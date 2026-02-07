import { addDoc, collection, doc, getDocs, increment, limit, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore';
import { Answer, Question, User } from '../types';
import { db } from './firebase';

/**
 * Post a new question
 * @param data - Question data (title, subject, description, bounty, type)
 * @param user - Current user posting the question
 * @returns Promise with the created question
 */
export const postQuestion = async (
    title: string,
    subject: string,
    description: string,
    bounty: number,
    type: 'material' | 'question',
    user: User
): Promise<Question> => {
    try {
        const questionData = {
            title,
            subject,
            description,
            bounty,
            type,

            // Denormalized Author Data
            authorId: user.id,
            authorName: user.name,
            authorUniversity: user.university,
            authorRole: user.role,

            status: 'open' as const,
            answerCount: 0,
            views: 0,

            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const docRef = await addDoc(collection(db, 'questions'), questionData);

        // Log Activity
        try {
            const { logUserActivity } = await import('./activityService');
            await logUserActivity(
                user.id,
                'question',
                `Asked: ${title}`,
                description.substring(0, 50) + (description.length > 50 ? '...' : ''),
                docRef.id
            );
        } catch (e) {
            console.error("Failed to log activity", e);
        }

        return {
            id: docRef.id,
            ...questionData
        } as Question;

    } catch (error) {
        console.error("Error posting question:", error);
        throw error;
    }
};

/**
 * Get questions with optional filtering
 * @param limitCount - Maximum number of questions to fetch
 * @returns Promise with array of questions
 */
export const getQuestions = async (limitCount = 20): Promise<Question[]> => {
    try {
        const q = query(
            collection(db, 'questions'),
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );

        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Question[];
    } catch (error) {
        console.error("Error fetching questions:", error);
        return [];
    }
};

/**
 * Subscribe to real-time question updates
 * @param onUpdate - Callback function to handle question updates
 * @returns Unsubscribe function
 */
export const subscribeToQuestions = (onUpdate: (questions: Question[]) => void) => {
    const q = query(
        collection(db, 'questions'),
        orderBy('createdAt', 'desc'),
        limit(50)
    );

    return onSnapshot(q, (snapshot) => {
        const questions = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Question[];
        onUpdate(questions);
    });
};

/**
 * Post an answer to a question
 * @param questionId - ID of the question
 * @param content - Answer content
 * @param user - User posting the answer
 * @returns Promise with the created answer
 */
export const postAnswer = async (
    questionId: string,
    content: string,
    user: User
): Promise<Answer> => {
    try {
        const answerData = {
            content,
            type: 'text' as const,

            // Denormalized Author Data
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,

            upvotes: 0,
            isAccepted: false,
            createdAt: new Date().toISOString()
        };

        // Add answer to subcollection
        const answerRef = await addDoc(
            collection(db, 'questions', questionId, 'answers'),
            answerData
        );

        // Increment answer count on question
        const questionRef = doc(db, 'questions', questionId);
        await updateDoc(questionRef, {
            answerCount: increment(1),
            updatedAt: new Date().toISOString()
        });

        // Log Activity
        try {
            const { logUserActivity } = await import('./activityService');
            await logUserActivity(
                user.id,
                'answer',
                `Answered a question`,
                content.substring(0, 50) + (content.length > 50 ? '...' : ''),
                answerRef.id
            );
        } catch (e) {
            console.error("Failed to log answer activity", e);
        }

        return {
            id: answerRef.id,
            ...answerData
        } as Answer;

    } catch (error) {
        console.error("Error posting answer:", error);
        throw error;
    }
};

/**
 * Get answers for a specific question
 * @param questionId - ID of the question
 * @returns Promise with array of answers
 */
export const getAnswers = async (questionId: string): Promise<Answer[]> => {
    try {
        const answersSnapshot = await getDocs(
            collection(db, 'questions', questionId, 'answers')
        );

        return answersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Answer[];
    } catch (error) {
        console.error("Error fetching answers:", error);
        return [];
    }
};

/**
 * Upvote an answer
 * @param questionId - ID of the question
 * @param answerId - ID of the answer to upvote
 */
export const upvoteAnswer = async (questionId: string, answerId: string): Promise<void> => {
    try {
        const answerRef = doc(db, 'questions', questionId, 'answers', answerId);
        await updateDoc(answerRef, {
            upvotes: increment(1)
        });
    } catch (error) {
        console.error("Error upvoting answer:", error);
        throw error;
    }
};

/**
 * Mark an answer as accepted (solution)
 * @param questionId - ID of the question
 * @param answerId - ID of the answer to accept
 */
export const markAnswerAsAccepted = async (questionId: string, answerId: string): Promise<void> => {
    try {
        // Mark answer as accepted
        const answerRef = doc(db, 'questions', questionId, 'answers', answerId);
        await updateDoc(answerRef, {
            isAccepted: true
        });

        // Update question status to fulfilled
        const questionRef = doc(db, 'questions', questionId);
        await updateDoc(questionRef, {
            status: 'fulfilled',
            updatedAt: new Date().toISOString()
        });

        // TODO: Award bounty karma to answer author

    } catch (error) {
        console.error("Error accepting answer:", error);
        throw error;
    }
};

/**
 * Increment view count for a question
 * @param questionId - ID of the question
 */
export const incrementQuestionViews = async (questionId: string): Promise<void> => {
    try {
        const questionRef = doc(db, 'questions', questionId);
        await updateDoc(questionRef, {
            views: increment(1)
        });
    } catch (error) {
        console.error("Error incrementing question views:", error);
        // Don't throw - view count is not critical
    }
};

/**
 * Delete a question
 * @param questionId - ID of the question
 * @param userId - ID of the user requesting deletion (must be author)
 */
export const deleteQuestion = async (questionId: string, userId: string): Promise<void> => {
    try {
        const questionRef = doc(db, 'questions', questionId);

        // Check ownership (fetching doc to verify)
        const { getDoc, deleteDoc } = await import('firebase/firestore');
        const docSnap = await getDoc(questionRef);

        if (!docSnap.exists()) throw new Error("Question not found");
        if (docSnap.data().authorId !== userId) throw new Error("Unauthorized");

        await deleteDoc(questionRef);

        // Delete Activity Log
        try {
            const { deleteActivityByRelatedId } = await import('./activityService');
            await deleteActivityByRelatedId(userId, questionId);
        } catch (e) {
            console.warn("Failed to delete activity log", e);
        }

    } catch (error) {
        console.error("Error deleting question:", error);
        throw error;
    }
};

/**
 * Delete an answer
 * @param questionId - ID of the question
 * @param answerId - ID of the answer
 * @param userId - ID of the user requesting deletion (must be author)
 */
export const deleteAnswer = async (questionId: string, answerId: string, userId: string): Promise<void> => {
    try {
        const answerRef = doc(db, 'questions', questionId, 'answers', answerId);

        // Check ownership
        const { getDoc, deleteDoc } = await import('firebase/firestore');
        const docSnap = await getDoc(answerRef);

        if (!docSnap.exists()) throw new Error("Answer not found");
        if (docSnap.data().authorId !== userId) throw new Error("Unauthorized");

        await deleteDoc(answerRef);

        // Decrement answer count
        const questionRef = doc(db, 'questions', questionId);
        await updateDoc(questionRef, {
            answerCount: increment(-1),
            updatedAt: new Date().toISOString()
        });

        // Delete Activity Log
        try {
            const { deleteActivityByRelatedId } = await import('./activityService');
            await deleteActivityByRelatedId(userId, answerId);
        } catch (e) {
            console.warn("Failed to delete activity log", e);
        }

    } catch (error) {
        console.error("Error deleting answer:", error);
        throw error;
    }
};
