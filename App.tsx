import { onAuthStateChanged } from 'firebase/auth';
import { Menu } from 'lucide-react';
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
import { subscribeToMaterials, upvoteMaterial } from './services/materialService';
import { subscribeToQuestions } from './services/questionService';
import { getUserProfile, getYearReviewStats } from './services/userService';
import { Group, Material, Question, User } from './types';
import { getRankInfo } from './utils';

// Lazy load heavy components
const StudyBuddy = lazy(() => import('./components/StudyBuddy').then(m => ({ default: m.StudyBuddy })));
const ConceptMap = lazy(() => import('./components/ConceptMap').then(m => ({ default: m.ConceptMap })));
const FlashcardGenerator = lazy(() => import('./components/FlashcardGenerator').then(m => ({ default: m.FlashcardGenerator })));
const YearInReview = lazy(() => import('./components/YearInReview').then(m => ({ default: m.YearInReview })));
const StudyTimer = lazy(() => import('./components/StudyTimer').then(m => ({ default: m.StudyTimer })));

const App = () => {
    const [view, setView] = useState('feed');
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLanguage();

    const [user, setUser] = useState<any>(null);
    const [userProfile, setUserProfile] = useState<User | null>(null);
    const { userKarma, notifications, addNotification, resetKarma } = useKarma(userProfile?.karma || 0);

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [materials, setMaterials] = useState<Material[]>([]);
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

    const handleUpvote = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasUpvoted[id] || !userProfile) return;

        try {
            // Optimistically update UI
            setHasUpvoted(prev => ({ ...prev, [id]: true }));
            setMaterials(prev => prev.map(m => m.id === id ? { ...m, upvotes: m.upvotes + 1 } : m));

            // Update Firestore and award karma
            await upvoteMaterial(id, userProfile.id);

            // Show notification
            addNotification("Upvoted Content", POINT_SYSTEM.UPVOTE_GIVEN);

            // Refresh user profile to get updated karma
            const updatedProfile = await getUserProfile(userProfile.id);
            if (updatedProfile) {
                setUserProfile(updatedProfile);
            }
        } catch (error) {
            console.error("Error upvoting:", error);
            // Revert optimistic update on error
            setHasUpvoted(prev => ({ ...prev, [id]: false }));
            setMaterials(prev => prev.map(m => m.id === id ? { ...m, upvotes: m.upvotes - 1 } : m));
        }
    };

    const handleSave = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const newSet = new Set(savedMaterialIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSavedMaterialIds(newSet);
    };


    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUser(user);
                setIsAuthenticated(true);

                // Fetch user profile
                const profile = await getUserProfile(user.uid);
                if (profile) {
                    setUserProfile(profile);
                    if (view === 'login' || view === 'register' || view === 'setup_profile') {
                        setView('feed');
                    }
                } else {
                    // New user, needs setup
                    setView('setup_profile');
                }
            } else {
                setUser(null);
                setUserProfile(null);
                setIsAuthenticated(false);
                setView('login');
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [view]);

    // Subscribe to materials feed
    useEffect(() => {
        const unsubscribe = subscribeToMaterials((newMaterials) => {
            setMaterials(newMaterials);
        });
        return () => unsubscribe();
    }, []);

    // Subscribe to questions
    useEffect(() => {
        const unsubscribe = subscribeToQuestions((newQuestions) => {
            setQuestions(newQuestions);
        });
        return () => unsubscribe();
    }, []);

    const handleProfileComplete = (newProfile: User) => {
        setUserProfile(newProfile);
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
        // Reset all user-specific state to initial values
        setMaterials([]);
        setQuestions([]);
        setGroups(mockGroups);
        setSavedMaterialIds(new Set());
        setHasUpvoted({});

        // Close all modals
        setSelectedMaterial(null);
        setShowStudyBuddy(false);
        setShowFlashcards(false);
        setShowConceptMap(false);
        setShowYearReview(false);
        setShowStudyTimer(false);
        setShowLogoutConfirm(false);

        // Reset study session data
        setStudySessions([]);
        setTodayStudyTime(0);

        // Reset karma and clear notifications
        resetKarma(0);

        // Navigate to login
        setView('login');
    };

    // Views rendering
    if (isLoading) return <div className="flex items-center justify-center h-screen bg-background-light dark:bg-[#050505] text-gray-900 dark:text-white">Loading...</div>;
    if (view === 'login') return <LoginView onSuccess={() => { }} onSwitchMode={() => setView('register')} />;
    if (view === 'register') return <RegisterView onSuccess={() => { }} onSwitchMode={() => setView('login')} />;
    if (view === 'setup_profile' && user) return <SetupProfileView user={user} onComplete={handleProfileComplete} />;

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
                {/* Mobile Header */}
                <div className="lg:hidden p-4 flex items-center justify-between border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] sticky top-0 z-20">
                    <div className="font-bold text-xl">Mate</div>
                    <button className="p-2" onClick={() => { }}><Menu /></button>
                </div>

                {view === 'feed' && (
                    <FeedView
                        materials={materials}
                        savedMaterialIds={savedMaterialIds}
                        hasUpvoted={hasUpvoted}
                        onMaterialClick={(m: Material) => setSelectedMaterial(m)}
                        onUpvote={handleUpvote}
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

                {view === 'profile' && (
                    <ProfileView
                        currentUser={userProfile!}
                        userKarma={userProfile?.karma || 0}
                        onShowYearReview={() => setShowYearReview(true)}
                        lang={lang}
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
                />
            )}

            {showStudyBuddy && selectedMaterial && (
                <div className="fixed inset-y-0 right-0 z-[60] w-full md:w-[450px] animate-slide-left shadow-2xl">
                    <StudyBuddy
                        content={selectedMaterial.content}
                        documentTitle={selectedMaterial.title}
                        onClose={() => setShowStudyBuddy(false)}
                    />
                </div>
            )}

            {showFlashcards && selectedMaterial && (
                <FlashcardGenerator
                    content={selectedMaterial.content}
                    onClose={() => setShowFlashcards(false)}
                />
            )}

            {showConceptMap && selectedMaterial && (
                <ConceptMap
                    content={selectedMaterial.content}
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

export default App;