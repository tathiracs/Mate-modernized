import {
    ChevronLeft,
    ChevronRight,
    Crown,
    Globe,
    Home,
    LogOut,
    MessageSquare,
    Moon,
    Sun,
    Trophy,
    Upload,
    UserCircle,
    Users,
    Wrench,
    Zap
} from 'lucide-react';
import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../constants/translations';
import { NavItem } from './NavItem';

interface SidebarProps {
    view: string;
    setView: (view: string) => void;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    userKarma: number;
    rankInfo: {
        currentRank: { name: string; threshold: number; color: string };
        nextRank: { name: string; threshold: number };
        progress: number;
    };
    lang: Language;
    setLang: (lang: Language) => void;
    onLogout: () => void;
}

export const Sidebar = React.memo(({ view, setView, theme, toggleTheme, userKarma, rankInfo, lang, setLang, onLogout }: SidebarProps) => {
    const t = TRANSLATIONS[lang];
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <>
            <aside className={`hidden lg:flex flex-col bg-white dark:bg-[#0B0F19] border-r border-gray-200/50 dark:border-white/5 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-72'} relative`}>
                {/* Collapse Toggle */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-8 w-6 h-6 bg-white dark:bg-[#0B0F19] border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-primary-600 hover:border-primary-600 transition-all hover:scale-110 z-10 shadow-lg"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                {/* Logo */}
                <div className="p-6 border-b border-gray-200 dark:border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/20 animate-pulse-glow">
                            <span className="font-bold text-xl text-white">M</span>
                        </div>
                        {!isCollapsed && (
                            <div className="animate-slide-down">
                                <h1 className="font-bold text-xl gradient-text">Mate</h1>
                                <p className="text-xs text-gray-500">Study Together</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    <NavItem icon={Home} label={t.nav.feed} active={view === 'feed'} onClick={() => setView('feed')} isCollapsed={isCollapsed} />
                    <NavItem icon={Upload} label={t.nav.upload} active={view === 'upload'} onClick={() => setView('upload')} isCollapsed={isCollapsed} />
                    <NavItem icon={Trophy} label={t.nav.leaderboard} active={view === 'leaderboard'} onClick={() => setView('leaderboard')} isCollapsed={isCollapsed} />
                    <NavItem icon={Wrench} label="Tools" active={view === 'tools'} onClick={() => setView('tools')} isCollapsed={isCollapsed} />
                    <NavItem icon={MessageSquare} label={t.nav.qa} active={view === 'requests'} onClick={() => setView('requests')} isCollapsed={isCollapsed} />
                    <NavItem icon={UserCircle} label={t.nav.profile} active={view === 'profile'} onClick={() => setView('profile')} isCollapsed={isCollapsed} />
                </nav>

                {/* Rank Progress */}
                {!isCollapsed && (
                    <div className="p-4 border-t border-gray-200 dark:border-white/5 animate-slide-up">
                        <div className="bg-gradient-to-br from-primary-600/5 to-secondary-500/5 dark:from-primary-600/10 dark:to-secondary-500/10 rounded-2xl p-4 border border-primary-600/20 relative overflow-hidden group hover:scale-105 transition-transform cursor-pointer">
                            <div className="absolute top-0 right-0 p-2 opacity-10">
                                <Crown size={40} className={rankInfo.currentRank.color} />
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Your Rank</span>
                                    <span className={`text-xs font-bold ${rankInfo.currentRank.color}`}>{rankInfo.currentRank.name}</span>
                                </div>

                                <div className="flex items-center gap-2 mb-3">
                                    <Zap size={18} className="text-gold" fill="currentColor" />
                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{userKarma.toLocaleString()}</span>
                                    <span className="text-sm text-gray-500">pts</span>
                                </div>

                                <div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded-full overflow-hidden mb-2">
                                    <div
                                        className="bg-gradient-to-r from-primary-600 to-secondary-500 h-full rounded-full transition-all duration-1000 relative"
                                        style={{ width: `${rankInfo.progress}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-500">
                                    {rankInfo.nextRank.threshold - userKarma} pts to <span className="font-bold text-primary-600">{rankInfo.nextRank.name}</span>
                                </p>
                            </div>

                            {/* Hover Shine Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                        </div>
                    </div>
                )}

                {/* Settings */}
                <div className={`p-4 border-t border-gray-200 dark:border-white/10 space-y-3 ${isCollapsed ? 'items-center' : ''}`}>
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className={`flex items-center gap-3 w-full p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-all hover:scale-105 ${isCollapsed ? 'justify-center' : ''}`}
                        aria-label="Toggle theme"
                    >
                        {theme === 'light' ? <Moon size={20} className="text-gray-600" /> : <Sun size={20} className="text-yellow-500" />}
                        {!isCollapsed && <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
                    </button>

                    {/* Language Toggle */}
                    {!isCollapsed && (
                        <button
                            onClick={() => setLang(lang === 'en' ? 'si' : 'en')}
                            className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-all hover:scale-105"
                            aria-label="Toggle language"
                        >
                            <Globe size={20} className="text-gray-600 dark:text-gray-400" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{lang === 'en' ? 'සිංහල' : 'English'}</span>
                        </button>
                    )}

                    {/* Logout Button */}
                    <button
                        onClick={onLogout}
                        className={`flex items-center gap-3 w-full p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-all hover:scale-105 text-red-600 dark:text-red-400 ${isCollapsed ? 'justify-center' : ''}`}
                        aria-label="Logout"
                    >
                        <LogOut size={20} />
                        {!isCollapsed && <span className="text-sm font-medium">{t.nav.logout}</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile Bottom Navigation */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#0A0A0A] border-t border-gray-200 dark:border-white/10 z-40 safe-area-bottom backdrop-blur-custom">
                <div className="flex items-center justify-around p-2">
                    <button onClick={() => setView('feed')} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'feed' ? 'text-[#0052FF]' : 'text-gray-500'}`}>
                        <Home size={22} />
                        <span className="text-xs font-medium">Feed</span>
                    </button>
                    <button onClick={() => setView('groups')} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'groups' ? 'text-[#0052FF]' : 'text-gray-500'}`}>
                        <Users size={22} />
                        <span className="text-xs font-medium">Groups</span>
                    </button>
                    <button onClick={() => setView('upload')} className="flex flex-col items-center gap-1 p-2 rounded-xl -mt-6">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#0052FF] to-[#00FF85] flex items-center justify-center shadow-lg shadow-blue-500/30 animate-pulse-glow">
                            <Upload size={24} className="text-white" />
                        </div>
                    </button>
                    <button onClick={() => setView('requests')} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'requests' ? 'text-[#0052FF]' : 'text-gray-500'}`}>
                        <MessageSquare size={22} />
                        <span className="text-xs font-medium">Q&A</span>
                    </button>
                    <button onClick={() => setView('profile')} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'profile' ? 'text-[#0052FF]' : 'text-gray-500'}`}>
                        <UserCircle size={22} />
                        <span className="text-xs font-medium">Profile</span>
                    </button>
                </div>
            </div>
        </>
    );
});

Sidebar.displayName = 'Sidebar';
