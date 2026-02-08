import { collection, collectionGroup, doc, getDoc, getDocs, increment, limit, orderBy, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { User } from '../types';
import { db } from './firebase';

export const getUserProfile = async (uid: string): Promise<User | null> => {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        if (userDoc.exists()) {
            return userDoc.data() as User;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
    }
};

export const createUserProfile = async (uid: string, data: Partial<User>) => {
    try {
        const userRef = doc(db, 'users', uid);
        const newUser: Partial<User> = {
            id: uid,
            ...data,
            karma: 0,
            badges: [],
            role: 'student',
            joinedAt: new Date().toISOString() // flexible timestamp
        };

        // Use setDoc with merge: true to avoid overwriting if somehow exists, 
        // though typically for new users we want to set initial state.
        await setDoc(userRef, newUser, { merge: true });
        return newUser as User;
    } catch (error) {
        console.error("Error creating user profile:", error);
        throw error;
    }
};

export const updateUserProfile = async (uid: string, data: Partial<User>) => {
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, data);
    } catch (error) {
        console.error("Error updating user profile:", error);
        throw error;
    }
};

/**
 * Increment user's karma points in Firestore
 * @param uid - User ID
 * @param points - Points to add (can be negative)
 */
export const incrementUserKarma = async (uid: string, points: number): Promise<void> => {
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            karma: increment(points)
        });
    } catch (error) {
        console.error("Error incrementing user karma:", error);
        throw error;
    }
};

/**
 * Get top users globally or by university
 * @param limitCount - Number of users to fetch (default: 20)
 * @param university - Optional university filter
 * @returns Array of top users sorted by karma
 */
export const getTopUsers = async (limitCount: number = 20, university?: string): Promise<User[]> => {
    try {
        const usersRef = collection(db, 'users');
        let q;

        if (university) {
            q = query(
                usersRef,
                where('university', '==', university),
                orderBy('karma', 'desc'),
                limit(limitCount)
            );
        } else {
            q = query(
                usersRef,
                orderBy('karma', 'desc'),
                limit(limitCount)
            );
        }

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => {
            const data = doc.data() as Partial<User>;
            return {
                id: doc.id,
                ...data
            } as User;
        });
    } catch (error) {
        console.error("Error fetching top users:", error);
        return [];
    }
};

/**
 * Get university rankings based on total karma
 * @returns Array of universities with their total scores
 */
export const getTopUniversities = async (): Promise<Array<{
    name: string;
    score: number;
    students: number;
}>> => {
    try {
        const usersRef = collection(db, 'users');
        const snapshot = await getDocs(usersRef);

        // Group users by university and calculate totals
        const universityMap = new Map<string, { score: number; students: number }>();

        snapshot.docs.forEach(doc => {
            const user = doc.data() as User;
            if (user.university) {
                const current = universityMap.get(user.university) || { score: 0, students: 0 };
                universityMap.set(user.university, {
                    score: current.score + (user.karma || 0),
                    students: current.students + 1
                });
            }
        });

        // Convert to array and sort by score
        return Array.from(universityMap.entries())
            .map(([name, data]) => ({ name, score: data.score, students: data.students }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10); // Top 10 universities
    } catch (error) {
        console.error("Error fetching top universities:", error);
        return [];
    }
};

/**
 * Get enhanced user profile with stats, activity, and achievements
 */
export const getEnhancedUserProfile = async (uid: string): Promise<User | null> => {
    try {
        const userProfile = await getUserProfile(uid);
        if (!userProfile) return null;

        const [stats, activity, achievements] = await Promise.all([
            getUserStats(uid),
            getUserActivity(uid),
            getUserAchievements(uid, userProfile.karma)
        ]);

        return {
            ...userProfile,
            stats,
            recentActivity: activity,
            achievements
        };
    } catch (error) {
        console.error("Error fetching enhanced profile:", error);
        return null;
    }
};

const getUserStats = async (uid: string) => {
    try {
        // Count uploads - using getDocs().size for reliability if count() is failing (e.g. index issues)
        const materialsRef = collection(db, 'materials');
        const qMaterials = query(materialsRef, where('authorId', '==', uid));
        const materialsSnapshot = await getDocs(qMaterials);
        const uploads = materialsSnapshot.size;

        // Count requests posted (questions)
        const questionsRef = collection(db, 'questions');
        const qQuestions = query(questionsRef, where('authorId', '==', uid));
        const questionsSnapshot = await getDocs(qQuestions);
        const requestsPosted = questionsSnapshot.size;

        // Mock other stats for now
        return {
            uploads,
            requestsPosted,
            studyStreak: Math.floor(Math.random() * 7),     // Placeholder
            totalViews: Math.floor(Math.random() * 500),    // Placeholder
            followers: Math.floor(Math.random() * 50),      // Placeholder
            following: Math.floor(Math.random() * 50)       // Placeholder
        };
    } catch (error) {
        console.error("Error getting user stats:", error);
        return {
            uploads: 0,
            requestsPosted: 0,
            studyStreak: 0,
            totalViews: 0,
            followers: 0,
            following: 0
        };
    }
};

/**
 * Get Year in Review Stats
 */
export const getYearReviewStats = async (userId: string, currentKarma: number) => {
    try {
        // Parallel queries for speed
        const qMaterials = query(collection(db, 'materials'), where('authorId', '==', userId));
        const qQuestions = query(collection(db, 'questions'), where('authorId', '==', userId));
        const qAnswers = query(collectionGroup(db, 'answers'), where('authorId', '==', userId));

        const [materialsSnap, questionsSnap, answersSnap] = await Promise.all([
            getDocs(qMaterials),
            getDocs(qQuestions),
            getDocs(qAnswers)
        ]);

        let totalDownloads = 0;
        let totalMaterialUpvotes = 0;
        let totalAnswerUpvotes = 0;
        let acceptedAnswers = 0;

        materialsSnap.docs.forEach(doc => {
            const data = doc.data() as any;
            totalDownloads += (data.downloads || 0);
            totalMaterialUpvotes += (data.upvotes || 0);
        });

        answersSnap.docs.forEach(doc => {
            const data = doc.data() as any;
            totalAnswerUpvotes += (data.upvotes || 0);
            if (data.isAccepted) acceptedAnswers++;
        });

        const uploadCount = materialsSnap.size;
        const questionCount = questionsSnap.size;
        const answerCount = answersSnap.size;

        const studentsHelped = totalDownloads + acceptedAnswers + (totalMaterialUpvotes + totalAnswerUpvotes);
        const contributions = uploadCount + questionCount + answerCount;

        // Determine Superpower
        let superpower = "The Scholar";
        let superpowerDescription = "Your dedication to learning is inspiring.";

        if (uploadCount > 5 && uploadCount > answerCount) {
            superpower = "The Note Ninja";
            superpowerDescription = "Your uploads are saving grades left and right.";
        } else if (answerCount > 5 && answerCount > uploadCount) {
            superpower = "The Problem Solver";
            superpowerDescription = "No question is too tough for you to crack.";
        } else if (currentKarma > 1000) {
            superpower = "Community Legend";
            superpowerDescription = "You're a pillar of the Mate community.";
        } else if (contributions > 20) {
            superpower = "The Consistent";
            superpowerDescription = "Show up, do the work. That's your motto.";
        }

        return {
            totalKarma: currentKarma,
            studentsHelped,
            contributions,
            superpower,
            superpowerDescription
        };

    } catch (error) {
        console.error("Error calculating year review:", error);
        return {
            totalKarma: currentKarma,
            studentsHelped: 0,
            contributions: 0,
            superpower: "The Scholar",
            superpowerDescription: "Your journey is just beginning."
        };
    }
};

const getUserActivity = async (uid: string) => {
    try {
        const { getUserActivityLogs } = await import('./activityService');
        const logs = await getUserActivityLogs(uid, 20);

        // Helper to safely get Date object
        const getDateObject = (dateField: any): Date => {
            if (!dateField) return new Date();
            if (typeof dateField?.toDate === 'function') {
                return dateField.toDate();
            }
            return new Date(dateField);
        };

        return logs.map(log => {
            const dateObj = getDateObject(log.createdAt);

            // Map karma/icons based on type (optional visual enhancement)
            let karma = 0;
            if (log.type === 'upload') karma = 150;
            if (log.type === 'answer') karma = 100;
            if (log.type === 'question') karma = 50;

            return {
                id: log.id,
                type: log.type,
                title: log.title,
                details: log.details,
                time: dateObj.toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                karma
            };
        });
    } catch (error) {
        console.error("Error getting user activity:", error);
        return [];
    }
};

const getUserAchievements = async (uid: string, karma: number) => {
    // Calculate achievements based on stats/karma
    // In a real app these might be stored in a collection
    return [
        { id: 1, name: 'First Upload', description: 'Uploaded your first material', icon: '🎯', unlocked: true }, // Assumes at least one upload if here
        { id: 2, name: 'Helper', description: 'Answered 10 questions', icon: '🤝', unlocked: karma > 500 },
        { id: 3, name: 'Popular', description: 'Got 100 upvotes', icon: '⭐', unlocked: karma > 1000 },
        { id: 4, name: 'Streak Master', description: '7 day study streak', icon: '🔥', unlocked: false },
        { id: 5, name: 'Top Contributor', description: 'Be in top 10 leaderboard', icon: '👑', unlocked: karma > 5000 },
        { id: 6, name: 'Mentor', description: 'Help 100 students', icon: '🎓', unlocked: karma > 10000 }
    ];
};
/**
 * Toggle saved status of a material for a user
 */
export const toggleSavedMaterial = async (userId: string, materialId: string): Promise<boolean> => {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            console.error("User document not found for toggling save");
            return false;
        }

        const userData = userDoc.data();
        const savedMaterials = userData?.savedMaterialIds || [];
        const isSaved = savedMaterials.includes(materialId);

        let newSavedMaterials;
        if (isSaved) {
            newSavedMaterials = savedMaterials.filter((id: string) => id !== materialId);
        } else {
            newSavedMaterials = [...savedMaterials, materialId];
        }

        await setDoc(userRef, {
            savedMaterialIds: newSavedMaterials
        }, { merge: true });

        return !isSaved;
    } catch (error) {
        console.error("Error toggling saved material:", error);
        throw error;
    }
};

/**
 * Get saved material IDs for a user
 */
export const getSavedMaterials = async (userId: string): Promise<string[]> => {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
            return userDoc.data().savedMaterialIds || [];
        }
        return [];
    } catch (error) {
        console.error("Error fetching saved materials:", error);
        return [];
    }
};
