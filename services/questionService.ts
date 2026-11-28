import { Answer, Question, User } from '../types';
import { api, pathId } from './apiClient';
import { mapRecord } from './apiMappers';

export const postQuestion = async (
    title: string, subject: string, description: string, bounty: number,
    type: 'material' | 'question', _user: User
): Promise<Question> => mapRecord(await api.post('/api/questions', { title, subject, description, bounty, type }));
export const getQuestions = async (limitCount = 50): Promise<Question[]> =>
    mapRecord(await api.get(`/api/questions?limit=${limitCount}`));
export const refreshQuestions = () => getQuestions();
export const getAnswers = async (questionId: string): Promise<Answer[]> =>
    mapRecord(await api.get(`/api/questions/${pathId(questionId)}/answers`));
export const postAnswer = async (questionId: string, content: string, _user?: User): Promise<Answer> =>
    mapRecord(await api.post(`/api/questions/${pathId(questionId)}/answers`, { content }));
export const upvoteAnswer = (qId: string, aId: string) =>
    api.post(`/api/questions/${pathId(qId)}/answers/${pathId(aId)}/upvote`);
export const markAnswerAsAccepted = (qId: string, aId: string) =>
    api.post(`/api/questions/${pathId(qId)}/answers/${pathId(aId)}/accept`);
export const incrementQuestionViews = (id: string) => api.post(`/api/questions/${pathId(id)}/view`);
export const deleteQuestion = (id: string, _userId?: string) => api.delete(`/api/questions/${pathId(id)}`);
export const deleteAnswer = (qId: string, aId: string, _userId?: string) =>
    api.delete(`/api/questions/${pathId(qId)}/answers/${pathId(aId)}`);
