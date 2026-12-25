import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';
import { authService } from '@/features/auth/service';
import { updateUser } from '@/features/auth';
import { useAppDispatch } from '@/hooks';
import { useToast } from '@/components/Toast/useToast';
import { apiError } from '@/components/shared/PanelKit';

export type ModuleCode = 'LANDLORD' | 'DUES' | 'TENANT';

/** Opens a module beside the ones in use; it then works from the same menu. */
export function useOpenModule() {
    const dispatch = useAppDispatch();
    const { showToast } = useToast();
    return useMutation({
        mutationFn: async (module: ModuleCode) => {
            unwrap((await apiClient.post<ResultDto<unknown>>('/v1/modules/open', { module })).data);
            dispatch(updateUser(await authService.getUser()));
        },
        onSuccess: () => showToast('Modül açıldı.', 'success'),
        onError: (err) => showToast(apiError(err, 'Modül açılamadı. Lütfen tekrar deneyin.'), 'error'),
    });
}
