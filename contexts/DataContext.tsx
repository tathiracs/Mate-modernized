import { onAuthStateChanged } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../services/firebase';
import { secureStorage } from '../services/secureStorage';
import { getUserProfile } from '../services/userService';
import { Material, User } from '../types';

interface DataContextType {
    user: User | null;
    loading: boolean;
    refreshUser: () => Promise<void>;
    // Cache for AI results
    aiCache: Record<string, any>;
    setAiCacheItem: (key: string, data: any) => void;
    getAiCacheItem: (key: string) => any;
    materials: Material[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [aiCache, setAiCache] = useState<Record<string, any>>({});

    const [materials, setMaterials] = useState<Material[]>([]);

    // Load initial state from Secure Storage (Cookies/Local)
    useEffect(() => {
        const cachedUser = secureStorage.getCookie<User>('mate_user_session');
        const cachedAi = secureStorage.getItem<Record<string, any>>('mate_ai_cache');
        const cachedMaterials = secureStorage.getItem<Material[]>('mate_feed_cache');

        if (cachedUser) {
            setUser(cachedUser);
            // Don't set loading to false yet, wait for Auth check to confirm valid token
        }
        if (cachedAi) {
            setAiCache(cachedAi);
        }
        if (cachedMaterials) {
            setMaterials(cachedMaterials);
        }
    }, []);

    // Monitor Auth State
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // User is signed in.
                if (user?.id === firebaseUser.uid) {
                    setLoading(false); // Already have user data
                    return;
                }

                // Fetch fresh profile
                try {
                    const profile = await getUserProfile(firebaseUser.uid);
                    if (profile) {
                        setUser(profile);
                        secureStorage.setCookie('mate_user_session', profile, 7); // Cache for 7 days
                    }
                } catch (error) {
                    console.error("Failed to fetch user profile", error);
                }
            } else {
                // User is signed out.
                setUser(null);
                secureStorage.removeCookie('mate_user_session');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user?.id]);

    // Feed Subscription (Managed globally to avoid refetching)
    useEffect(() => {
        if (!user) return; // Only fetch feed if logged in

        // Dynamic import to avoid circular dep issues if any
        import('../services/materialService').then(({ subscribeToMaterials }) => {
            const unsubscribe = subscribeToMaterials((newMaterials) => {
                setMaterials(newMaterials);
                // Update Cache
                secureStorage.setItem('mate_feed_cache', newMaterials.slice(0, 20)); // Cache first 20 items
            });
            return () => unsubscribe();
        });
    }, [user?.id]);

    const refreshUser = async () => {
        if (!auth.currentUser) return;
        const profile = await getUserProfile(auth.currentUser.uid);
        if (profile) {
            setUser(profile);
            secureStorage.setCookie('mate_user_session', profile, 7);
        }
    };

    const setAiCacheItem = (key: string, data: any) => {
        setAiCache(prev => {
            const newState = { ...prev, [key]: data };
            secureStorage.setItem('mate_ai_cache', newState);
            return newState;
        });
    };

    const getAiCacheItem = (key: string) => {
        return aiCache[key] || null;
    };

    return (
        <DataContext.Provider value={{ user, loading, refreshUser, aiCache, setAiCacheItem, getAiCacheItem, materials }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};
