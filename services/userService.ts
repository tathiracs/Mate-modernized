import { User } from '../types';
import type { YearReviewStats } from '../components/YearInReview';
import { api, ApiError, pathId } from './apiClient';
import { mapUser } from './apiMappers';

export type ProfileInput = Pick<User, 'name'> & Partial<Pick<User,
    'university' | 'school' | 'major' | 'year' | 'grade' | 'interests'>>;

export const getUserProfile = async (id: string): Promise<User | null> => {
    try { return mapUser(await api.get(`/api/users/${pathId(id)}`)); }
    catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
    }
};
export const createUserProfile = async (data: ProfileInput): Promise<User> =>
    mapUser(await api.post('/api/users', data));
export const updateUserProfile = (id: string, data: Partial<ProfileInput>) => api.put(`/api/users/${pathId(id)}`, data);
export const getEnhancedUserProfile = async (signal?: AbortSignal): Promise<User> =>
    mapUser(await api.get('/api/users/me', signal));
export const getTopUsers = async (limitCount = 20, university?: string): Promise<User[]> => {
    const query = new URLSearchParams({ limit: String(limitCount) });
    if (university) query.set('university', university);
    return (await api.get<unknown[]>(`/api/users/leaderboard?${query}`)).map(mapUser);
};
export const getTopUniversities = () => api.get<{ name: string; score: number; students: number }[]>('/api/users/universities');
export const getYearReviewStats = (id: string, _currentKarma?: number) =>
    api.get<YearReviewStats>(`/api/users/${pathId(id)}/year-review`);
export const toggleSavedMaterial = async (id: string, materialId: string): Promise<boolean> =>
    (await api.post<{ is_saved: boolean }>(`/api/users/${pathId(id)}/saved/${pathId(materialId)}`)).is_saved;
export const getSavedMaterials = (id: string) => api.get<string[]>(`/api/users/${pathId(id)}/saved`);
