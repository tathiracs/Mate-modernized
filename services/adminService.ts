import { Report } from '../types';
import { api, pathId } from './apiClient';
import { mapRecord } from './apiMappers';

export const getReports = async (): Promise<Report[]> => mapRecord(await api.get('/api/reports'));
export const updateReportStatus = (id: string, status: 'reviewed' | 'resolved') =>
    api.put(`/api/reports/${pathId(id)}/status`, { status });
export const deleteReportedContent = (report: Report) => api.post(`/api/reports/${pathId(report.id)}/delete-content`);
export const getAdminStats = () => api.get<{ users: number; materials: number; questions: number; reports: number }>('/api/admin/stats');
