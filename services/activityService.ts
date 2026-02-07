import { addDoc, collection, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from './firebase';

export type ActivityType = 'upload' | 'question' | 'answer' | 'upvote';

export interface ActivityLog {
    id?: string;
    type: ActivityType;
    title: string;
    details?: string;
    relatedId: string; // ID of the material/question/answer
    createdAt: any; // Timestamp
}

export const logUserActivity = async (
    userId: string,
    type: ActivityType,
    title: string,
    details: string,
    relatedId: string
) => {
    try {
        const activityRef = collection(db, `users/${userId}/activity`);
        await addDoc(activityRef, {
            type,
            title,
            details,
            relatedId,
            createdAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error logging activity:", error);
        // Don't block the main action if logging fails
    }
};

export const getUserActivityLogs = async (userId: string, limitCount = 20) => {
    try {
        const activityRef = collection(db, `users/${userId}/activity`);
        const q = query(
            activityRef,
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as ActivityLog));
    } catch (error) {
        console.error("Error fetching user activity logs:", error);
        return [];
    }
};

export const deleteActivityByRelatedId = async (userId: string, relatedId: string) => {
    try {
        const activityRef = collection(db, `users/${userId}/activity`);
        const q = query(activityRef, where('relatedId', '==', relatedId));
        const snapshot = await getDocs(q);

        const deletePromises = snapshot.docs.map(doc => import('firebase/firestore').then(({ deleteDoc }) => deleteDoc(doc.ref)));
        await Promise.all(deletePromises);
    } catch (error) {
        console.error("Error deleting activity log:", error);
    }
};
