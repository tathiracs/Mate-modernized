
import {
    collection,
    deleteDoc,
    doc,
    getCountFromServer,
    getDocs,
    query,
    updateDoc
} from 'firebase/firestore';
import { Report } from '../types';
import { db } from './firebase';

// Fetch all reports
export const getReports = async (): Promise<Report[]> => {
    try {
        // Temporarily removed orderBy to rule out missing index issues
        const q = query(collection(db, 'reports'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Report));
    } catch (error) {
        console.error("Error fetching reports:", error);
        return [];
    }
};

// Resolve or Dismiss a report
export const updateReportStatus = async (reportId: string, status: 'reviewed' | 'resolved'): Promise<void> => {
    try {
        const reportRef = doc(db, 'reports', reportId);
        await updateDoc(reportRef, { status });
    } catch (error) {
        console.error("Error updating report status:", error);
        throw error;
    }
};

// Delete Content (Material, Question, or Answer)
export const deleteReportedContent = async (report: Report): Promise<void> => {
    try {
        let collectionName = '';
        let subCollectionName = '';
        let parentCollectionName = '';

        if (report.targetType === 'material') {
            collectionName = 'materials';
        } else if (report.targetType === 'question') {
            collectionName = 'questions';
        } else if (report.targetType === 'answer') {
            // Answers are subcollections of questions
            // We need to find the parent question ID. 
            // Ideally, the Report should store parentId for answers.
            // But for now, let's assume we can fetch it or structure is known.
            // Wait, our Report type has targetId, but not parentId.
            // If we delete an answer, we need the question ID.
            // Let's first try to find the answer in the reported content? 
            // Or we should assume the Report creation logic included parentId in targetId?
            // Actually, for answers, we need the parent question ID.
            // Let's assume we can't delete answers easily without parent ID unless we do a collection group query or search.
            // OR we can update Report type to include parentId.

            // For now, let's implement Material and Question deletion.
            // Answers might need manual handling or schema update.
            console.warn("Answer deletion requires parent ID implementation");
            return;
        }

        if (collectionName) {
            await deleteDoc(doc(db, collectionName, report.targetId));
        }

        // Mark report as resolved
        await updateReportStatus(report.id, 'resolved');

    } catch (error) {
        console.error("Error deleting content:", error);
        throw error;
    }
};

// Get System Stats with isolated error handling
export const getAdminStats = async () => {
    const getCountSafe = async (colName: string): Promise<number> => {
        try {
            const snapshot = await getCountFromServer(collection(db, colName));
            return snapshot.data().count;
        } catch (error) {
            console.error(`Error fetching count for ${colName}:`, error);
            return 0;
        }
    };

    const [users, materials, questions, reports] = await Promise.all([
        getCountSafe('users'),
        getCountSafe('materials'),
        getCountSafe('questions'),
        getCountSafe('reports')
    ]);

    return { users, materials, questions, reports };
};
