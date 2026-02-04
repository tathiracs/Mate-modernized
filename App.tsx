import { Menu } from 'lucide-react';
import React, { useState } from 'react';
import { LoginView, RegisterView } from './components/Auth';
import { ConceptMap } from './components/ConceptMap';
import { FlashcardGenerator } from './components/FlashcardGenerator';
import { KarmaToast } from './components/KarmaToast';
import { LeaderboardView } from './components/LeaderboardView';
import { Sidebar } from './components/Sidebar';
import { StudyBuddy } from './components/StudyBuddy';
import { YearInReview } from './components/YearInReview';
import { currentUser, initialRequestsData, mockGroups, mockMaterialsData, POINT_SYSTEM } from './constants';
import { FeedView } from './features/feed';
import { GroupsView } from './features/groups';
import { MaterialDetailView } from './features/materialDetail';
import { ProfileView } from './features/profile';
import { RequestsView } from './features/requests';
import { UploadView } from './features/upload';
import { useKarma, useLanguage, useTheme } from './hooks';
import { Material } from './types';
import { getRankInfo } from './utils';

const App = () => {
    const [view, setView] = useState('feed');
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLanguage();
    const { userKarma, notifications, addNotification } = useKarma(currentUser.karma);
    const [materials, setMaterials] = useState(mockMaterialsData);
    const [requests, setRequests] = useState(initialRequestsData);
    const [savedMaterialIds, setSavedMaterialIds] = useState<Set<string>>(new Set());
    const [hasUpvoted, setHasUpvoted] = useState<Record<string, boolean>>({});

    // Modal states
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [showStudyBuddy, setShowStudyBuddy] = useState(false);
    const [showFlashcards, setShowFlashcards] = useState(false);
    const [showConceptMap, setShowConceptMap] = useState(false);
    const [showYearReview, setShowYearReview] = useState(false);

    const rankInfo = getRankInfo(userKarma);

    const handleUpvote = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasUpvoted[id]) return;

        setHasUpvoted(prev => ({ ...prev, [id]: true }));
        setMaterials(prev => prev.map(m => m.id === id ? { ...m, upvotes: m.upvotes + 1 } : m));
        addNotification("Upvoted Content", POINT_SYSTEM.UPVOTE_GIVEN);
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

    const handleUpload = (groupId: string) => {
        addNotification("Upload Successful", POINT_SYSTEM.UPLOAD);
        setView('feed');
    };

    const handlePostRequest = () => {
        setView('requests');
    };

    // Views rendering
    if (view === 'login') return <LoginView onSuccess={() => setView('feed')} onSwitchMode={() => setView('register')} />;
    if (view === 'register') return <RegisterView onSuccess={() => setView('feed')} onSwitchMode={() => setView('login')} />;

    return (
        <div className={`min-h-screen bg-gray-50 dark:bg-[#050505] text-gray-900 dark:text-white flex transition-colors duration-300 font-sans`}>
            <Sidebar
                view={view}
                setView={setView}
                theme={theme}
                toggleTheme={toggleTheme}
                userKarma={userKarma}
                rankInfo={rankInfo}
                lang={lang}
                setLang={setLang}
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
                        requests={requests}
                        onSelectRequest={() => { }}
                        onPostRequest={handlePostRequest}
                        userUniversity={currentUser.university}
                        lang={lang}
                    />
                )}

                {view === 'upload' && (
                    <UploadView
                        onBack={() => setView('feed')}
                        onUpload={handleUpload}
                        groups={mockGroups}
                        lang={lang}
                    />
                )}

                {view === 'leaderboard' && (
                    <LeaderboardView currentUserUniversity={currentUser.university} />
                )}

                {view === 'groups' && (
                    <GroupsView
                        groups={mockGroups}
                        currentUser={currentUser}
                        lang={lang}
                    />
                )}

                {view === 'profile' && (
                    <ProfileView
                        currentUser={currentUser}
                        userKarma={userKarma}
                        onShowYearReview={() => setShowYearReview(true)}
                        lang={lang}
                    />
                )}

                {view === 'requests' && (
                    <RequestsView
                        requests={requests}
                        onPostRequest={handlePostRequest}
                        lang={lang}
                    />
                )}

            </main>

            {/* Overlays / Modals */}
            <KarmaToast notifications={notifications} />

            {selectedMaterial && (
                <MaterialDetailView
                    material={selectedMaterial}
                    onClose={() => setSelectedMaterial(null)}
                    onShowStudyBuddy={() => setShowStudyBuddy(true)}
                    onShowFlashcards={() => setShowFlashcards(true)}
                    onShowConceptMap={() => setShowConceptMap(true)}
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
                    username={currentUser.name}
                    onClose={() => setShowYearReview(false)}
                />
            )}

        </div>
    );
};

export default App;