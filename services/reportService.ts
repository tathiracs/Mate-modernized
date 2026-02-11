
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Report } from '../types';
import { db } from './firebase';

export const submitReport = async (
    reportData: Omit<Report, 'id' | 'createdAt' | 'status'>
): Promise<string> => {
    try {
        const report = {
            ...reportData,
            status: 'pending',
            createdAt: serverTimestamp() // Use server timestamp for consistency
        };

        const docRef = await addDoc(collection(db, 'reports'), report);
        return docRef.id;
    } catch (error) {
        console.error("Error submitting report:", error);
        throw error;
    }
};
