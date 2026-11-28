import { Report } from '../types';
import { api } from './apiClient';

export const submitReport = async (data: Omit<Report, 'id' | 'createdAt' | 'status'>): Promise<string> =>
    (await api.post<{ id: string }>('/api/reports', {
        target_id: data.targetId, target_type: data.targetType, target_content: data.targetContent,
        reported_author_id: data.reportedAuthorId, reported_author_name: data.reportedAuthorName,
        reason: data.reason, description: data.description
    })).id;
