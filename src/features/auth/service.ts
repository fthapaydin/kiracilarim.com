import apiClient from "../../lib/api-client";
import { JavaUser, JavaSubscriptionPlan, ResultDto, toWebUser, unwrap } from "../../lib/java-api";
import { AppConfig, User } from "./types";

export interface LoginResponse {
    user: User;
    token: string;
}

export interface RegisterData {
    name: string;
    surname: string;
    email: string;
    phone?: string;
    password?: string;
    password_confirmation?: string;
}

export interface ResetPasswordData {
    email: string;
    verification_code: string;
    password?: string;
    password_confirmation?: string;
}

/** Java: AuthResponse (dto/auth/AuthResponse.java) */
interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    userId: number;
    email: string;
    name: string;
    role: string;
    userType: string;
}

/** Java: ConfigResponseDto (dto/config/response/ConfigResponseDto.java) */
interface JavaConfig {
    userSubscriptionDetail?: {
        subscriptionStartsAt?: string | null;
        subscriptionExpiresAt?: string | null;
        subscriptionPlan?: JavaSubscriptionPlan | null;
    } | null;
    actionNeeded?: boolean | null;
    unReadNotification?: number | null;
}

const fetchMe = async (token?: string): Promise<User> => {
    const response = await apiClient.get<ResultDto<JavaUser>>('/auth/me', token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined);
    return toWebUser(unwrap(response.data));
};

/** Turns a Java AuthResponse into the { user, token } the pages store. */
const completeAuth = async (auth: AuthResponse): Promise<LoginResponse> => {
    const user = await fetchMe(auth.accessToken);
    return { user, token: auth.accessToken };
};

/** Google Cloud "Web application" OAuth client ID; empty hides the Google button. */
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

/**
 * Sign in, or sign up as a landlord, with a Google ID token (Java POST /auth/google).
 * The web panel is for landlords, so a new account is created as one; an
 * existing account keeps its type.
 */
const googleSignIn = async (idToken: string): Promise<LoginResponse> => {
    const response = await apiClient.post<ResultDto<AuthResponse>>('/auth/google', { idToken, userType: 'LANDLORD' });
    return completeAuth(unwrap(response.data));
};

const login = async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<ResultDto<AuthResponse>>('/auth/login', { email, password });
    return completeAuth(unwrap(response.data));
};

export const authService = {
    login,
    googleSignIn,

    register: async (data: RegisterData): Promise<LoginResponse> => {
        const response = await apiClient.post<ResultDto<AuthResponse>>('/auth/register', {
            name: data.name,
            surname: data.surname,
            email: data.email,
            phone: data.phone || null,
            password: data.password,
        });
        return completeAuth(unwrap(response.data));
    },

    forgotPassword: async (email: string) => {
        const response = await apiClient.post<ResultDto<void>>('/auth/forgot-password', { email });
        unwrap(response.data);
        return response.data;
    },

    /** Resets the password, then signs in with it (the page expects { user, token }). */
    resetPassword: async (data: ResetPasswordData): Promise<LoginResponse> => {
        const response = await apiClient.post<ResultDto<void>>('/auth/reset-password', {
            // The API checks the code against this account only (brute-force protection).
            email: data.email,
            verificationCode: data.verification_code,
            password: data.password,
            passwordConfirmation: data.password_confirmation,
        });
        unwrap(response.data);
        return login(data.email, data.password || '');
    },

    logout: async () => {
        await apiClient.post('/auth/logout');
    },

    /** Deletes the account and everything in it, permanently. Accounts without a password set one first. */
    deleteAccount: async (password: string) => {
        const response = await apiClient.delete<ResultDto<void>>('/user/account', {
            data: { confirmation: 'DELETE', password },
            timeout: 60000,
        });
        unwrap(response.data);
    },

    getUser: async (): Promise<User> => fetchMe(),

    updatePassword: async (data: { current_password?: string; password?: string; password_confirmation?: string }) => {
        if (data.password !== data.password_confirmation) {
            throw new Error('Yeni şifreler eşleşmiyor');
        }
        const response = await apiClient.post<ResultDto<void>>('/auth/change-password', {
            old_password: data.current_password,
            new_password: data.password,
        });
        unwrap(response.data);
        // The Java API keeps the current session; no new token is issued.
        return { success: true, message: response.data?.message, token: undefined as string | undefined };
    },

    /** Returns { success, payload: AppConfig } like the old API did. */
    getConfig: async (): Promise<{ success: boolean; payload: AppConfig }> => {
        const response = await apiClient.get<ResultDto<JavaConfig>>('/v1/config');
        const cfg = unwrap(response.data) || {};
        const detail = cfg.userSubscriptionDetail;
        const plan = detail?.subscriptionPlan ?? null;
        const expiresAt = detail?.subscriptionExpiresAt ?? null;
        const isActive = !!plan && (!expiresAt || new Date(expiresAt).getTime() > Date.now());
        return {
            success: true,
            payload: {
                subscription: {
                    has_active_subscription: isActive,
                    active_subscription: plan
                        ? {
                            // The lock overlay loads plan details with this id.
                            id: plan.id,
                            name: plan.name,
                            starts_at: detail?.subscriptionStartsAt ?? '',
                            expires_at: expiresAt ?? '',
                            is_active: isActive,
                        }
                        : null,
                    is_on_free_plan: !plan || Number(plan.price ?? 0) === 0,
                    action_need: !!cfg.actionNeeded,
                },
                unread_notifications_count: Number(cfg.unReadNotification ?? 0),
            },
        };
    },
};
