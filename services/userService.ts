import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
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
