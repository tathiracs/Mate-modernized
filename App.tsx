import { Globe, Home, LogOut, Menu, MessageSquare, Moon, Sun, Trophy, Upload, UserCircle, Wrench, Zap } from 'lucide-react';
import React, { lazy, useEffect, useState } from 'react';
import { LoginView, RegisterView } from './components/Auth';
import { KarmaToast } from './components/KarmaToast';
import { LeaderboardView } from './components/LeaderboardView';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { QuestionPostModal } from './components/QuestionPostModal';
import { Sidebar } from './components/Sidebar';
import { YearReviewStats } from './components/YearInReview';
import { mockGroups, POINT_SYSTEM } from './constants';
import { SetupProfileView } from './features/auth/SetupProfileView';
import { FeedView } from './features/feed';
import { MaterialDetailView } from './features/materialDetail';
import { ProfileView } from './features/profile';
import { RequestsView } from './features/requests';
import { ToolsView } from './features/tools/ToolsView';
import { UploadView } from './features/upload';
import { useKarma, useLanguage, useTheme } from './hooks';
import { auth } from './services/firebase';
import { upvoteMaterial } from './services/materialService';
import { subscribeToQuestions } from './services/questionService';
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
    const { user: userProfile, loading: isLoading, materials } = useData();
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
            getYearReviewStats(userProfile.id, userProfile.karma).then(setYearReviewStats);
        }
    }, [showYearReview, userProfile]);

    const handleLike = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasUpvoted[id] || !userProfile) return;

        try {
            // Optimistically update UI
            setHasUpvoted(prev => ({ ...prev, [id]: true }));
            // Note: materials in context are read-only (immutable-ish), updating them locally in feed view 
            // is tricky if we don't have a setMaterials in context exposed properly, 
            // but we rely on real-time subscription in DataContext to update materials eventually.
            // For now, optimistic update might not reflect in 'materials' array from context immediately 
            // unless we update it. But FeedView uses 'materials' prop. 

            // Update Firestore 
            await upvoteMaterial(id, userProfile.id);

        } catch (error) {
            console.error("Error liking:", error);
            setHasUpvoted(prev => ({ ...prev, [id]: false }));
        }
    };

    // Load saved materials when user logs in
    useEffect(() => {
        const loadSavedMaterials = async () => {
            if (userProfile?.id) {
                try {
                    const savedIds = await getSavedMaterials(userProfile.id);
                    setSavedMaterialIds(new Set(savedIds));
                } catch (error) {
                    console.error("Error loading saved materials:", error);
                }
            }
        };
        loadSavedMaterials();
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
            await toggleSavedMaterial(userProfile.id, materialId);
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


    // Subscribe to questions (Keep local for now, or move to context later)
    useEffect(() => {
        if (!userProfile) return;
        const unsubscribe = subscribeToQuestions((newQuestions) => {
            setQuestions(newQuestions);
        });
        return () => unsubscribe();
    }, [userProfile]);

    const handleProfileComplete = (newProfile: User) => {
        // Refresh handled by context automatically via auth change usually, 
        // but we might need to force refresh if profile setup creates user doc after auth.
        // For now, assuming context updates.
        setView('feed');
    };

    const handleUpload = (groupId: string) => {
        addNotification("Upload Successful", POINT_SYSTEM.UPLOAD);
        setView('feed');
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
            addNotification('Question Posted!', 0);
            setShowQuestionModal(false);
        } catch (error) {
            console.error('Error posting question:', error);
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
            await auth.signOut();
        } catch (error) {
            console.error("Error signing out:", error);
        }
        // State reset handled by view change and context update
        resetKarma(0);
        setShowLogoutConfirm(false); // Reset logout modal state
        setView('login');
    };

    // Views rendering
    if (isLoading) return <div className="flex items-center justify-center h-screen bg-background-light dark:bg-[#050505] text-gray-900 dark:text-white">Loading...</div>;

    // Auth Views
    if (!userProfile && view === 'login') return <LoginView onSuccess={() => { }} onSwitchMode={() => setView('register')} />;
    if (!userProfile && view === 'register') return <RegisterView onSuccess={() => { }} onSwitchMode={() => setView('login')} />;

    // Setup Profile (if logged in but no profile - rare if context handles it well)
    // Actually Context returns null user if no profile found.
    // If auth.currentUser exists but userProfile is null? 
    // The DataContext sets user to null if no profile. 
    // We need to handle "Authenticated but no Profile" state.
    // DataContext currently sets loading=false if user is missing.
    // So if auth is valid but profile missing -> user is null.
    // We need to know if auth is valid. 
    // Let's rely on standard flow: Login -> Setup.

    if (view === 'setup_profile') return <SetupProfileView user={auth.currentUser} onComplete={handleProfileComplete} />;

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
                {/* Top Navigation Bar - Desktop & Mobile */}
                <div className="lg:flex p-4 flex items-center justify-between border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] sticky top-0 z-20 backdrop-blur-lg bg-opacity-95 dark:bg-opacity-95">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <span className="font-bold text-xl text-white">M</span>
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="font-bold text-lg gradient-text">Mate</h1>
                            <p className="text-xs text-gray-500">Study Together</p>
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:flex items-center gap-2">
                        <button
                            onClick={() => setView('feed')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'feed' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <Home size={18} />
                            <span className="text-sm font-medium">Feed</span>
                        </button>
                        <button
                            onClick={() => setView('upload')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'upload' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <Upload size={18} />
                            <span className="text-sm font-medium">Upload</span>
                        </button>
                        <button
                            onClick={() => setView('leaderboard')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'leaderboard' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <Trophy size={18} />
                            <span className="text-sm font-medium">Leaderboard</span>
                        </button>
                        <button
                            onClick={() => setView('tools')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'tools' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <Wrench size={18} />
                            <span className="text-sm font-medium">Tools</span>
                        </button>
                        <button
                            onClick={() => setView('requests')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'requests' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <MessageSquare size={18} />
                            <span className="text-sm font-medium">Q&A</span>
                        </button>
                        <button
                            onClick={() => setView('profile')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${view === 'profile' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            <UserCircle size={18} />
                            <span className="text-sm font-medium">Profile</span>
                        </button>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-2">
                        {/* Karma Display */}
                        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-br from-primary-600/5 to-secondary-500/5 border border-primary-600/20">
                            <Zap size={16} className="text-gold" fill="currentColor" />
                            <span className="text-sm font-bold text-gray-900 dark:text-white">{userProfile?.karma.toLocaleString()}</span>
                            <span className="text-xs text-gray-500">pts</span>
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
                            aria-label="Toggle theme"
                        >
                            {theme === 'light' ? <Moon size={20} className="text-gray-600" /> : <Sun size={20} className="text-yellow-500" />}
                        </button>

                        {/* Language Toggle */}
                        <button
                            onClick={() => setLang(lang === 'en' ? 'si' : 'en')}
                            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
                            aria-label="Toggle language"
                        >
                            <Globe size={18} className="text-gray-600 dark:text-gray-400" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{lang === 'en' ? 'සිංහල' : 'English'}</span>
                        </button>

                        {/* Logout Button */}
                        <button
                            onClick={() => setShowLogoutConfirm(true)}
                            className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-all text-red-600 dark:text-red-400"
                            aria-label="Logout"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>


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
                        onPostRequest={handlePostRequest}
                        lang={lang}
                        currentUser={userProfile!}
                    />
                )}

            </main>

            {/* Overlays / Modals */}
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
                    onDownloadComplete={() => {
                        // Small delay to ensure Firestore real-time update has propagated
                        setTimeout(() => {
                            // Refresh the selected material with updated data from materials array
                            const updatedMaterial = materials.find(m => m.id === selectedMaterial.id);
                            if (updatedMaterial) {
                                setSelectedMaterial(updatedMaterial);
                            }
                        }, 500);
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