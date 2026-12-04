import { useAuthContext } from '@asgardeo/auth-react';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ApiError, initApiClient } from '../services/apiClient';
import { getMaterials } from '../services/materialService';
import { secureStorage } from '../services/secureStorage';
import { getEnhancedUserProfile } from '../services/userService';
import { Material, User } from '../types';

interface DataContextType {
    user: User | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    needsProfileSetup: boolean;
    identity: { name: string; email: string };
    refreshUser: () => Promise<void>;
    aiCache: Record<string, unknown>;
    setAiCacheItem: (key: string, data: unknown) => void;
    getAiCacheItem: (key: string) => unknown;
    materials: Material[];
    refreshMaterials: () => Promise<void>;
    signOut: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { state, getAccessToken, signOut: sdkSignOut, error: authError } = useAuthContext();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [needsProfileSetup, setNeedsProfileSetup] = useState(false);
    const [aiCache, setAiCache] = useState<Record<string, unknown>>({});
    const [materials, setMaterials] = useState<Material[]>([]);
    const sessionKey = state.isAuthenticated ? state.sub || 'authenticated' : '';
    const activeSession = useRef(sessionKey);
    activeSession.current = sessionKey;
    const tokenProvider = useRef(getAccessToken);
    tokenProvider.current = getAccessToken;
    const profileRequest = useRef<AbortController | null>(null);

    const clearSession = useCallback(() => {
        profileRequest.current?.abort();
        setUser(null);
        setMaterials([]);
        setAiCache({});
        setNeedsProfileSetup(false);
        setError(null);
        secureStorage.removeCookie('mate_user_session');
        secureStorage.removeItem('mate_feed_cache');
        secureStorage.removeItem('mate_ai_cache');
    }, []);

    useEffect(() => {
        initApiClient(state.isAuthenticated ? () => tokenProvider.current() : null);
        return () => initApiClient(null);
    }, [sessionKey]);

    const refreshUser = useCallback(async () => {
        const session = activeSession.current;
        if (!session) return;
        profileRequest.current?.abort();
        const request = new AbortController();
        profileRequest.current = request;
        const isCurrent = () => !request.signal.aborted && activeSession.current === session;
        setError(null);
        try {
            const profile = await getEnhancedUserProfile(request.signal);
            if (!isCurrent()) return;
            setUser(profile);
            setNeedsProfileSetup(false);
        } catch (err) {
            if (!isCurrent()) return;
            if (err instanceof ApiError && err.status === 404) {
                setUser(null);
                setNeedsProfileSetup(true);
            } else {
                setError(err instanceof Error ? err.message : 'Failed to load your profile.');
            }
        } finally {
            if (profileRequest.current === request) profileRequest.current = null;
            if (isCurrent()) setLoading(false);
        }
    }, []);

    useEffect(() => {
        clearSession();
        if (state.isLoading) return;
        if (!sessionKey) { setLoading(false); return; }
        setLoading(true);
        void refreshUser();
        return () => profileRequest.current?.abort();
    }, [sessionKey, state.isLoading, clearSession, refreshUser]);

    const refreshMaterials = useCallback(async () => {
        const session = activeSession.current;
        if (!session) return;
        const data = await getMaterials();
        if (activeSession.current === session) setMaterials(data);
    }, []);

    useEffect(() => {
        if (!user) return;
        let cancelled = false;
        let pending = false;
        const refresh = async () => {
            if (pending || cancelled) return;
            pending = true;
            try { await refreshMaterials(); }
            catch (err) { if (!cancelled) console.error('Failed to load materials', err); }
            finally { pending = false; }
        };
        void refresh();
        const timer = window.setInterval(refresh, 30000);
        return () => { cancelled = true; window.clearInterval(timer); };
    }, [user?.id, refreshMaterials]);

    const signOut = async () => {
        activeSession.current = '';
        initApiClient(null);
        clearSession();
        try { await sdkSignOut(); }
        catch (err) {
            activeSession.current = sessionKey;
            initApiClient(() => tokenProvider.current());
            await refreshUser();
            throw err;
        }
    };

    return (
        <DataContext.Provider value={{
            user, loading: state.isLoading || loading, error: error || authError?.message || null,
            isAuthenticated: state.isAuthenticated, needsProfileSetup,
            identity: { name: state.displayName || state.username || '', email: state.email || '' },
            refreshUser, materials, refreshMaterials, aiCache,
            setAiCacheItem: (key, data) => setAiCache(prev => ({ ...prev, [key]: data })),
            getAiCacheItem: key => aiCache[key] ?? null, signOut
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within a DataProvider');
    return context;
};
