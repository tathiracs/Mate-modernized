import { api, pathId } from './apiClient';
import { mapRecord } from './apiMappers';

export type ActivityType = 'upload' | 'question' | 'answer' | 'upvote';
export interface ActivityLog {
    id: string; type: ActivityType; title: string; details?: string; relatedId: string; createdAt: string;
}
// Writes and deletion are performed by the backend alongside the corresponding action.
export const getUserActivityLogs = async (id: string, limitCount = 20): Promise<ActivityLog[]> =>
    mapRecord(await api.get(`/api/users/${pathId(id)}/activity?limit=${limitCount}`));
