import { ConceptMapData, Flashcard } from '../types';
import { api } from './apiClient';

export interface StudyHistoryMessage { role: 'user' | 'model'; parts: { text: string }[] }
export const sendStudyBuddyMessage = (message: string, context: string, history: StudyHistoryMessage[] = []) =>
    api.post<{ text: string }>('/api/ai/chat', { message, context, history });
export const performAISearch = (query: string) => api.post<{ text: string; sources: { uri: string; title: string }[] }>('/api/ai/search', { query });
export const generateFlashcards = (content: string) => api.post<Flashcard[]>('/api/ai/flashcards', { content });
export const generateConceptMap = (content: string, title: string) => api.post<ConceptMapData>('/api/ai/concept-map', { content, title });
export const analyzeFileMetadata = (filename: string) => api.post<{
    title: string; subject: string; description: string; tags: string[];
}>('/api/ai/analyze-file', { filename });
