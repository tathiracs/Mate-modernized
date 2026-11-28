import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { LoginView } from './components/Auth';
import { KarmaToast } from './components/KarmaToast';
import { LeaderboardView } from './components/LeaderboardView';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { QuestionPostModal } from './components/QuestionPostModal';
import { Sidebar } from './components/Sidebar';
import { YearReviewStats } from './components/YearInReview';
import { mockGroups, POINT_SYSTEM } from './constants';
import { AdminDashboard } from './features/admin/AdminDashboard';
import { SetupProfileView } from './features/auth/SetupProfileView';
import { FeedView } from './features/feed';
import { MaterialDetailView } from './features/materialDetail';
import { ProfileView } from './features/profile';
import { RequestsView } from './features/requests';
import { ToolsView } from './features/tools/ToolsView';
import { UploadView } from './features/upload';
import { useKarma, useLanguage, useTheme } from './hooks';
import { getMaterial, upvoteMaterial } from './services/materialService';
import { getQuestions } from './services/questionService';
import { getSavedMaterials, getYearReviewStats, toggleSavedMaterial } from './services/userService';
import { Group, Material, Question, User } from './types';
import { getRankInfo } from './utils';


// Lazy load heavy components
const StudyBuddy = lazy(() => import('./components/StudyBuddy').then(m => ({ default: m.StudyBuddy })));
const ConceptMap = lazy(() => import('./components/ConceptMap').then(m => ({ default: m.ConceptMap })));
const FlashcardGenerator = lazy(() => import('./components/FlashcardGenerator').then(m => ({ default: m.FlashcardGenerator })));
const YearInReview = lazy(() => import('./components/YearInReview').then(m => ({ default: m.YearInReview })));
const StudyTimer = lazy(() => import('./components/StudyTimer').then(m => ({ default: m.StudyTimer })));

import { DataProvider, useData } from './contexts/DataContext';

const MateApp = () => {
    const [view, setView] = useState('feed');
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLanguage();

    // Global Data from Context
    const {
        user: userProfile, loading: isLoading, materials, error, isAuthenticated,
        needsProfileSetup, identity, refreshUser, refreshMaterials, signOut
    } = useData();

    // Check URL for admin route on mount
    useEffect(() => {
        if (window.location.pathname === '/admin') {
            if (userProfile && userProfile.role === 'admin') {
                setView('admin');
            } else if (userProfile) {
                // Logged in but not admin
                setView('feed');
                window.history.pushState({}, '', '/');
            }
        }
    }, [userProfile]);
    const { userKarma, notifications, addNotification, resetKarma } = useKarma(userProfile?.karma || 0);

    const [questions, setQuestions] = useState<Question[]>([]);
    const [groups, setGroups] = useState<Group[]>(mockGroups);
    const [savedMaterialIds, setSavedMaterialIds] = useState<Set<string>>(new Set());
    const [hasUpvoted, setHasUpvoted] = useState<Record<string, boolean>>({});

    // Modal states
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [showStudyBuddy, setShowStudyBuddy] = useState(false);
    const [showFlashcards, setShowFlashcards] = useState(false);
    const [showConceptMap, setShowConceptMap] = useState(false);
    const [showYearReview, setShowYearReview] = useState(false);
    const [showStudyTimer, setShowStudyTimer] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showQuestionModal, setShowQuestionModal] = useState(false);

    // Study session tracking
    const [studySessions, setStudySessions] = useState<any[]>([]);
    const [todayStudyTime, setTodayStudyTime] = useState(0);

    const [yearReviewStats, setYearReviewStats] = useState<YearReviewStats | undefined>(undefined);

    const rankInfo = getRankInfo(userProfile?.karma || 0);

    useEffect(() => {
        if (showYearReview && userProfile) {
            getYearReviewStats(userProfile.id).then(setYearReviewStats).catch(err => console.error('Failed to load year review', err));
        }
    }, [showYearReview, userProfile]);

    useEffect(() => {
        if (!userProfile) return;
        setHasUpvoted(Object.fromEntries(materials.map(material => [material.id, material.upvotedBy?.includes(userProfile.id) || false])));
    }, [materials, userProfile?.id]);

    const handleLike = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasUpvoted[id] || !userProfile) return;

        try {
            // Optimistically update UI
            setHasUpvoted(prev => ({ ...prev, [id]: true }));
            await upvoteMaterial(id, userProfile.id);
            await Promise.all([refreshMaterials(), refreshUser()]);

        } catch (error) {
            console.error("Error liking:", error);
            setHasUpvoted(prev => ({ ...prev, [id]: false }));
        }
    };

    // Load saved materials when user logs in
    useEffect(() => {
        let cancelled = false;
        const loadSavedMaterials = async () => {
            if (userProfile?.id) {
                try {
                    const savedIds = await getSavedMaterials(userProfile.id);
                    if (!cancelled) setSavedMaterialIds(new Set(savedIds));
                } catch (error) {
                    console.error("Error loading saved materials:", error);
                }
            }
        };
        void loadSavedMaterials();
        return () => { cancelled = true; };
    }, [userProfile?.id]);

    const handleSave = async (materialId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userProfile) {
            setView('login');
            return;
        }

        // Optimistic update
        const isSaved = savedMaterialIds.has(materialId);
        setSavedMaterialIds(prev => {
            const next = new Set(prev);
            if (isSaved) {
                next.delete(materialId);
            } else {
                next.add(materialId);
            }
            return next;
        });

        try {
            const saved = await toggleSavedMaterial(userProfile.id, materialId);
            setSavedMaterialIds(prev => {
                const next = new Set(prev);
                if (saved) next.add(materialId); else next.delete(materialId);
                return next;
            });
        } catch (error) {
            console.error("Error saving material:", error);
            // Revert on error
            setSavedMaterialIds(prev => {
                const next = new Set(prev);
                if (isSaved) {
                    next.add(materialId);
                } else {
                    next.delete(materialId);
                }
                return next;
            });
            addNotification("Failed to save", 0);
        }
    };


    // Route protection and redirection handled by checking userProfile
    useEffect(() => {
        if (!isLoading) {
            if (userProfile) {
                if (view === 'login' || view === 'register' || view === 'setup_profile') {
                    setView('feed');
                }
            } else {
                if (view !== 'register' && view !== 'login') {
                    setView('login');
                }
            }
        }
    }, [userProfile, isLoading, view]);


    const currentUserId = useRef(userProfile?.id);
    currentUserId.current = userProfile?.id;
    const refreshQuestions = useCallback(async () => {
        const id = currentUserId.current;
        if (!id) return;
        const data = await getQuestions();
        if (currentUserId.current === id) setQuestions(data);
    }, []);

    useEffect(() => {
        setQuestions([]);
        setHasUpvoted({});
        setSavedMaterialIds(new Set());
        setSelectedMaterial(null);
        setShowStudyBuddy(false);
        setShowFlashcards(false);
        setShowConceptMap(false);
        setShowQuestionModal(false);
        setShowYearReview(false);
        setYearReviewStats(undefined);
        if (!userProfile) return;
        let pending = false;
        const refresh = async () => {
            if (pending) return;
            pending = true;
            try { await refreshQuestions(); }
            catch (err) { console.error('Failed to load questions', err); }
            finally { pending = false; }
        };
        void refresh();
        const timer = window.setInterval(refresh, 30000);
        return () => window.clearInterval(timer);
    }, [userProfile?.id, refreshQuestions]);

    const handleProfileComplete = async (_newProfile: User) => {
        await refreshUser();
        setView('feed');
    };

    const handleUpload = async (_groupId: string) => {
        addNotification("Upload Successful", POINT_SYSTEM.UPLOAD);
        setView('feed');
        await Promise.all([refreshMaterials(), refreshUser()]);
    };

    const handlePostRequest = () => {
        setShowQuestionModal(true);
    };

    const handleQuestionSubmit = async (data: {
        title: string;
        subject: string;
        description: string;
        bounty: number;
        type: 'material' | 'question';
    }) => {
        if (!userProfile) return;

        try {
            const { postQuestion } = await import('./services/questionService');
            await postQuestion(
                data.title,
                data.subject,
                data.description,
                data.bounty,
                data.type,
                userProfile
            );
            await Promise.all([refreshQuestions(), refreshUser()]);
            addNotification('Question Posted!', 0);
            setShowQuestionModal(false);
        } catch (error) {
            console.error('Error posting question:', error);
            throw error;
        }
    };

    const handleCreateGroup = (groupData: { name: string; description: string; isPrivate: boolean; themeColor: string }) => {
        const newGroup: Group = {
            id: `group-${Date.now()}`,
            name: groupData.name,
            description: groupData.description,
            memberCount: 1,
            isPrivate: groupData.isPrivate,
            themeColor: groupData.themeColor
        };
        setGroups(prev => [newGroup, ...prev]);
        addNotification("Group Created", 100);
    };

    const handleSessionComplete = (session: any) => {
        setStudySessions(prev => [...prev, session]);
        setTodayStudyTime(prev => prev + session.duration);
        addNotification(`${session.type === 'pomodoro' ? 'Focus Session' : 'Break'} Complete!`, session.karmaEarned);
    };

    const handleLogout = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error("Error signing out:", error);
            addNotification("Sign-out failed. Please try again.", 0);
            return;
        }
        // State reset handled by view change and context update
        resetKarma(0);
        setShowLogoutConfirm(false); // Reset logout modal state
        setView('login');
    };

    // Views rendering
    if (isLoading) return <div className="flex items-center justify-center h-screen bg-background-light dark:bg-[#050505] text-gray-900 dark:text-white">Loading...</div>;

    if (error) return <div role="alert" className="p-10 text-center space-y-4"><p>{error}</p><button onClick={() => void refreshUser()}>Retry</button>{isAuthenticated && <button className="ml-4" onClick={handleLogout}>Sign out</button>}</div>;
    if (isAuthenticated && needsProfileSetup) return <SetupProfileView identity={identity} onComplete={handleProfileComplete} />;
    if (!userProfile) return <LoginView onSuccess={() => {}} onSwitchMode={() => setView('register')} />;

    return (
        <div className={`min-h-screen bg-background-light dark:bg-[#050505] text-gray-900 dark:text-white flex transition-colors duration-300 font-sans`}>
            <Sidebar
                view={view}
                setView={setView}
                theme={theme}
                toggleTheme={toggleTheme}
                userKarma={userProfile?.karma || 0}
                rankInfo={rankInfo}
                lang={lang}
                setLang={setLang}
                onLogout={() => setShowLogoutConfirm(true)}
            />

            <main className="flex-1 h-screen overflow-y-auto relative">

                {view === 'admin' && userProfile?.role === 'admin' && (
                    <AdminDashboard
                        currentUser={userProfile}
                        onClose={() => {
                            setView('feed');
                            window.history.pushState({}, '', '/');
                        }}
                    />
                )}

                {view === 'feed' && (
                    <FeedView
                        materials={materials}
                        savedMaterialIds={savedMaterialIds}
                        hasUpvoted={hasUpvoted}
                        onMaterialClick={(m: Material) => setSelectedMaterial(m)}
                        onUpvote={handleLike}
                        onSave={handleSave}
                        setView={setView}
                        requests={questions}
                        onSelectRequest={() => { }}
                        onPostRequest={handlePostRequest}
                        userUniversity={userProfile?.university || ''}
                        lang={lang}
                        currentUser={userProfile}
                    />
                )}

                {view === 'upload' && (
                    <UploadView
                        onBack={() => setView('feed')}
                        onUpload={handleUpload}
                        groups={groups}
                        lang={lang}
                        currentUser={userProfile!}
                    />
                )}

                {view === 'leaderboard' && (
                    <LeaderboardView currentUserUniversity={userProfile?.university || ''} />
                )}

                {view === 'tools' && (
                    <ToolsView />
                )}

                {view === 'profile' && userProfile && (
                    <ProfileView
                        currentUser={userProfile}
                        userKarma={userProfile.karma}
                        onShowYearReview={() => setShowYearReview(true)}
                        lang={lang}
                        savedMaterialIds={savedMaterialIds}
                        materials={materials}
                        onMaterialClick={setSelectedMaterial}
                        onLike={handleLike}
                        onSave={handleSave}
                        hasUpvoted={hasUpvoted}
                    />
                )}

                {view === 'requests' && (
                    <RequestsView
                        requests={questions}
                        onRefresh={refreshQuestions}
                        onPostRequest={handlePostRequest}
                        lang={lang}
                        currentUser={userProfile!}
                    />
                )}

            </main>

            {/* Overlays / Modals */}
            <Suspense fallback={<div className="fixed inset-0 z-[70] bg-white/90 dark:bg-black/90 flex items-center justify-center">Loading...</div>}>
            <KarmaToast notifications={notifications} />

            {showLogoutConfirm && (
                <LogoutConfirmModal
                    onConfirm={handleLogout}
                    onCancel={() => setShowLogoutConfirm(false)}
                    lang={lang}
                />
            )}

            {selectedMaterial && (
                <MaterialDetailView
                    material={selectedMaterial}
                    onClose={() => setSelectedMaterial(null)}
                    onShowStudyBuddy={() => setShowStudyBuddy(true)}
                    onShowFlashcards={() => setShowFlashcards(true)}
                    onShowConceptMap={() => setShowConceptMap(true)}
                    currentUser={userProfile}
                    onDownloadComplete={async () => {
                        const updated = await getMaterial(selectedMaterial.id);
                        setSelectedMaterial(updated);
                        await refreshMaterials();
                    }}
                />
            )}

            {showStudyBuddy && selectedMaterial && (
                <div className="fixed inset-y-0 right-0 z-[60] w-full md:w-[450px] animate-slide-left shadow-2xl">
                    <StudyBuddy
                        content={selectedMaterial.extractedContent || selectedMaterial.content}
                        documentTitle={selectedMaterial.title}
                        onClose={() => setShowStudyBuddy(false)}
                    />
                </div>
            )}

            {showFlashcards && selectedMaterial && (
                <FlashcardGenerator
                    content={selectedMaterial.extractedContent || selectedMaterial.content}
                    onClose={() => setShowFlashcards(false)}
                />
            )}

            {showConceptMap && selectedMaterial && (
                <ConceptMap
                    content={selectedMaterial.extractedContent || selectedMaterial.content}
                    title={selectedMaterial.title}
                    onClose={() => setShowConceptMap(false)}
                />
            )}

            {showYearReview && (
                <YearInReview
                    username={userProfile?.name || 'Scholar'}
                    onClose={() => setShowYearReview(false)}
                    stats={yearReviewStats}
                />
            )}

            {showStudyTimer && (
                <StudyTimer
                    onClose={() => setShowStudyTimer(false)}
                    onSessionComplete={handleSessionComplete}
                    currentMaterial={selectedMaterial || undefined}
                />
            )}

            </Suspense>

            {/* Floating Action Button - Study Timer */}
            <button
                onClick={() => setShowStudyTimer(true)}
                className="fixed bottom-24 lg:bottom-8 right-8 w-16 h-16 bg-[#4F46E5] text-white rounded-full shadow-2xl shadow-indigo-500/40 flex items-center justify-center hover:scale-110 transition-all z-50 group"
                title="Start Study Session"
                style={{ backgroundColor: '#4F46E5', color: 'white' }}
            >
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="#FFFFFF" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#10B981] rounded-full animate-ping"></div>
            </button>

            {/* Question Post Modal */}
            {showQuestionModal && userProfile && (
                <QuestionPostModal
                    onClose={() => setShowQuestionModal(false)}
                    onSubmit={handleQuestionSubmit}
                    currentUser={userProfile}
                />
            )}
        </div>
    );
};

const App = () => {
    return (
        <DataProvider>
            <MateApp />
        </DataProvider>
    );
};

export default App;