export interface User {
    id: number;
    name: string;
    surname: string;
    email: string;
    phone: string;
    token?: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}
