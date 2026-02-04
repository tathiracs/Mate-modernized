import { BookOpen, Globe, HelpCircle, LogOut, Moon, Sun, Trophy, Upload, User as UserIcon, Users, Zap } from 'lucide-react';
import React from 'react';
import { Language, TRANSLATIONS } from '../constants/translations';
import { RankInfo } from '../utils/rankUtils';
import { NavItem } from './NavItem';

interface SidebarProps {
    view: string;
    setView: (view: string) => void;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    userKarma: number;
    rankInfo: RankInfo;
    lang: Language;
    setLang: (lang: Language) => void;
}

export const Sidebar = React.memo(({ view, setView, theme, toggleTheme, userKarma, rankInfo, lang, setLang }: SidebarProps) => {
    const { currentRank, nextRank, progress } = rankInfo;
    const t = TRANSLATIONS[lang];

    const toggleLang = () => {
        setLang(lang === 'en' ? 'si' : 'en');
    };

    return (
        <div className="hidden lg:flex flex-col w-64 border-r border-gray-200 dark:border-white/10 h-screen sticky top-0 bg-white dark:bg-[#050505] p-6 transition-colors duration-300 will-change-transform">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('feed')}>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0052FF] to-[#00FF85] flex items-center justify-center shadow-lg shadow-blue-500/20 dark:shadow-none">
                        <span className="font-bold text-xl text-white">M</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Mate</h1>
                </div>
            </div>

            <nav className="space-y-2 flex-1">
                <NavItem icon={<BookOpen size={20} />} label={t.nav.materials} active={view === 'feed'} onClick={() => setView('feed')} />
                <NavItem icon={<Users size={20} />} label={t.nav.groups} active={view === 'groups'} onClick={() => setView('groups')} />
                <NavItem icon={<HelpCircle size={20} />} label={t.nav.qa} active={view === 'requests'} onClick={() => setView('requests')} badge="2" />
                <NavItem icon={<Trophy size={20} />} label={t.nav.leaderboard} active={view === 'leaderboard'} onClick={() => setView('leaderboard')} />
                <NavItem icon={<Upload size={20} />} label={t.nav.upload} onClick={() => setView('upload')} />
                <div className="pt-4 border-t border-gray-200 dark:border-white/10 mt-4">
                    <NavItem icon={<UserIcon size={20} />} label={t.nav.profile} active={view === 'profile'} onClick={() => setView('profile')} />
                </div>
            </nav>

            <div className="space-y-4">
                <button
                    onClick={toggleLang}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <Globe size={18} /> {lang === 'en' ? 'English' : 'සිංහල'}
                    </div>
                    <span className="text-xs font-bold text-[#0052FF] bg-[#0052FF]/10 px-2 py-0.5 rounded">
                        {t.nav.langName}
                    </span>
                </button>

                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                    <span className="text-sm font-medium">{theme === 'dark' ? t.nav.darkMode : t.nav.lightMode}</span>
                    {theme === 'dark' ? <Moon size={18} className="text-[#0052FF]" /> : <Sun size={18} className="text-[#FF8A00]" />}
                </button>

                <div className="bg-gray-50 dark:bg-[#111] rounded-2xl p-4 border border-gray-200 dark:border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Trophy size={48} className={currentRank.color} />
                    </div>

                    <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-bold ${currentRank.color}`}>{currentRank.name}</span>
                        <Zap size={16} className="text-[#FF8A00] fill-[#FF8A00]" />
                    </div>

                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{userKarma.toLocaleString()}</div>

                    <div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded-full overflow-hidden mb-2">
                        <div
                            className="bg-gradient-to-r from-[#FF8A00] to-[#FF4B1F] h-full rounded-full transition-all duration-1000"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                        <span>{currentRank.threshold}</span>
                        <span>{nextRank.threshold} ({t.profile.toGo})</span>
                    </div>
                </div>

                <button
                    onClick={() => setView('login')}
                    className="w-full flex items-center justify-center gap-2 text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 py-2 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors"
                >
                    <LogOut size={16} /> {t.nav.logout}
                </button>
            </div>
        </div>
    );
});

Sidebar.displayName = 'Sidebar';
