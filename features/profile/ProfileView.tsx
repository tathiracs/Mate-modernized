import {
    Bookmark,
    BookOpen,
    Calendar,
    Camera,
    CheckCircle,
    Crown,
    Edit3,
    Flame,
    HelpCircle,
    MessageSquare,
    Settings,
    Share2,
    Star,
    TrendingUp,
    Trophy,
    Zap
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { MaterialCard } from '../../components/MaterialCard';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { useShare } from '../../hooks/useShare';
import { Material, User } from '../../types';
import { getRankInfo } from '../../utils/rankUtils';

interface ProfileViewProps {
    currentUser: User;
    userKarma: number;
    onShowYearReview: () => void;
    lang: Language;
    savedMaterialIds: Set<string>;
    materials: Material[];
    onMaterialClick: (material: Material) => void;
    onLike: (id: string, e: React.MouseEvent) => void;
    onSave: (id: string, e: React.MouseEvent) => void;
    hasUpvoted: Record<string, boolean>;
}

export const ProfileView = ({
    currentUser,
    userKarma,
    onShowYearReview,
    lang,
    savedMaterialIds,
    materials,
    onMaterialClick,
    onLike,
    onSave,
    hasUpvoted
}: ProfileViewProps) => {
    const t = TRANSLATIONS[lang];
    const rankInfo = getRankInfo(currentUser.karma);
    const { handleShare } = useShare();
    const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'achievements' | 'referrals' | 'saved'>('overview');

    // ... (existing code lines 37-414)

    {/* Saved Tab Content */ }
    {
        activeTab === 'saved' && (
            <div className="animate-fade-in-up">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Saved Materials</h3>

                {(savedMaterialIds?.size || 0) > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {materials
                            .filter(m => savedMaterialIds.has(m.id))
                            .map(material => (
                                <MaterialCard
                                    key={material.id}
                                    material={material}
                                    isSaved={true}
                                    isUpvoted={!!hasUpvoted[material.id]}
                                    onClick={onMaterialClick}
                                    onUpvote={onLike}
                                    onSave={onSave}
                                    currentUser={currentUser}
                                />
                            ))
                        }
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#111] rounded-2xl p-12 text-center border border-gray-200 dark:border-white/5">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <Bookmark size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No saved items yet</h3>
                        <p className="text-gray-500">Bookmark materials you want to revisit later.</p>
                    </div>
                )}
            </div>
        )
    }

    const [stats, setStats] = useState(currentUser.stats || {
        uploads: 0,
        requestsPosted: 0,
        studyStreak: 0,
        totalViews: 0,
        followers: 0,
        following: 0
    });

    const [recentActivity, setRecentActivity] = useState(currentUser.recentActivity || []);
    const [achievements, setAchievements] = useState(currentUser.achievements || []);

    useEffect(() => {
        const loadEnhancedProfile = async () => {
            // Import dynamically to avoid circular dependencies if any
            const { getEnhancedUserProfile } = await import('../../services/userService');
            const enhanced = await getEnhancedUserProfile(currentUser.id);
            if (enhanced) {
                if (enhanced.stats) setStats(enhanced.stats);
                if (enhanced.recentActivity) setRecentActivity(enhanced.recentActivity);
                if (enhanced.achievements) setAchievements(enhanced.achievements);
            }
        };

        void loadEnhancedProfile().catch(err => console.error("Failed to load profile details", err));
    }, [currentUser.id]);

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto animate-fade-in">
            {/* Header Card with Cover Photo */}
            <div className="bg-white dark:bg-[#111] rounded-3xl border border-gray-200 dark:border-white/5 relative overflow-hidden mb-8 shadow-xl">
                {/* Cover Photo */}
                <div className="h-48 bg-gradient-to-r from-[#0052FF] to-[#00FF85] relative">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <button className="absolute top-4 right-4 p-2 bg-white/10 backdrop-blur-md rounded-lg text-white hover:bg-white/20 transition-colors">
                        <Camera size={20} />
                    </button>
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl"></div>
                </div>

                {/* Profile Info */}
                <div className="px-8 pb-8">
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 relative z-10">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-2xl border-4 border-white dark:border-[#111] bg-gradient-to-br from-[#0052FF] to-[#00FF85] p-1 shadow-2xl">
                                <div className="w-full h-full rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-4xl font-bold text-gray-500">
                                    {currentUser.name.charAt(0)}
                                </div>
                            </div>
                            <button className="absolute bottom-0 right-0 p-2 bg-[#0052FF] rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                <Edit3 size={16} />
                            </button>
                        </div>

                        {/* Name and Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{currentUser.name}</h2>
                                {currentUser.role === 'verified_student' && (
                                    <span className="px-3 py-1 bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85] text-xs font-bold rounded-full border border-[#00FF85]/20 flex items-center gap-1">
                                        <CheckCircle size={12} /> Verified Student
                                    </span>
                                )}
                                <span className={`px-3 py-1 ${rankInfo.currentRank.color} bg-gray-100 dark:bg-white/5 text-xs font-bold rounded-full flex items-center gap-1`}>
                                    <Crown size={12} /> {rankInfo.currentRank.name}
                                </span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 mb-3">{currentUser.university}</p>

                            {/* Badges */}
                            <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-4">
                                {currentUser.badges.map(badge => (
                                    <span key={badge} className="px-3 py-1 bg-gradient-to-r from-[#0052FF]/10 to-[#00FF85]/10 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg border border-[#0052FF]/20">
                                        {badge}
                                    </span>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-6 justify-center md:justify-start text-sm">
                                <div className="text-center">
                                    <div className="font-bold text-xl text-[#FF8A00] flex items-center gap-1 justify-center">
                                        <Zap size={16} className="text-yellow-400" fill="currentColor" />
                                        {currentUser.karma.toLocaleString()}
                                    </div>
                                    <div className="text-gray-500">Spark Points</div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-3 w-full md:w-auto">
                            <Button variant="outline" onClick={onShowYearReview} className="w-full md:w-auto">
                                <Calendar size={18} className="mr-2" /> {t.profile.yearReview}
                            </Button>
                            <div className="flex gap-2">
                                <Button variant="ghost" className="flex-1" onClick={() => handleShare(`${currentUser.name}'s Profile`, `Check out ${currentUser.name} on Mate!`, window.location.href)}>
                                    <Share2 size={18} className="mr-2" /> Share
                                </Button>
                                <Button variant="ghost">
                                    <Settings size={18} />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-white/10 overflow-x-auto pb-2">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-6 py-3 font-medium transition-colors relative whitespace-nowrap ${activeTab === 'overview' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Overview
                    {activeTab === 'overview' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`px-6 py-3 font-medium transition-colors relative whitespace-nowrap ${activeTab === 'activity' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Activity
                    {activeTab === 'activity' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('achievements')}
                    className={`px-6 py-3 font-medium transition-colors relative whitespace-nowrap ${activeTab === 'achievements' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Achievements
                    {activeTab === 'achievements' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('saved')}
                    className={`px-6 py-3 font-medium transition-colors relative whitespace-nowrap flex items-center gap-2 ${activeTab === 'saved' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    <Bookmark size={18} className={activeTab === 'saved' ? 'fill-current' : ''} />
                    Saved
                    {activeTab === 'saved' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('referrals')}
                    className={`px-6 py-3 font-bold transition-colors relative whitespace-nowrap flex items-center gap-2 ${activeTab === 'referrals' ? 'text-[#FF8A00]' : 'text-gray-500 hover:text-[#FF8A00]'}`}
                >
                    <Crown size={18} className={activeTab === 'referrals' ? 'fill-current' : ''} />
                    Invite & Earn
                    {activeTab === 'referrals' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF8A00]"></div>}
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
                    {/* Invite Teaser Card */}
                    <div onClick={() => setActiveTab('referrals')} className="md:col-span-3 bg-gradient-to-r from-[#0052FF] to-[#00C6FF] rounded-2xl p-1 cursor-pointer hover:scale-[1.01] transition-transform">
                        <div className="bg-white dark:bg-[#111] rounded-xl p-6 h-full flex items-center justify-between relative overflow-hidden group">
                            <div className="relative z-10 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-full bg-[#0052FF]/10 flex items-center justify-center text-[#0052FF] text-3xl font-bold animate-bounce-slow">
                                    🎁
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Invite Friends, Get Premium Gold!</h3>
                                    <p className="text-gray-500">You're 3 invites away from unlocking the exclusive Gold Theme.</p>
                                </div>
                            </div>
                            <Button className="bg-[#0052FF] hover:bg-[#0040CC] text-white border-none shadow-lg shadow-blue-500/30">
                                Get My Link
                            </Button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30 transition-all hover:-translate-y-1 hover:shadow-lg group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#0052FF]/10 flex items-center justify-center text-[#0052FF] group-hover:bg-[#0052FF] group-hover:text-white transition-colors">
                                <BookOpen size={24} />
                            </div>
                            <TrendingUp size={20} className="text-green-500" />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-1">{stats.uploads}</h3>
                        <p className="text-sm text-gray-500 font-medium">Total Uploads</p>
                    </div>

                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#00FF85]/30 transition-all hover:-translate-y-1 hover:shadow-lg group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#00FF85]/10 flex items-center justify-center text-[#00CC6A] dark:text-[#00FF85] group-hover:bg-[#00FF85] group-hover:text-black transition-colors">
                                <MessageSquare size={24} />
                            </div>
                            <TrendingUp size={20} className="text-green-500" />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-1">{stats.requestsPosted}</h3>
                        <p className="text-sm text-gray-500 font-medium">Requests Posted</p>
                    </div>

                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#FF8A00]/30 transition-all hover:-translate-y-1 hover:shadow-lg group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#FF8A00]/10 flex items-center justify-center text-[#FF8A00] group-hover:bg-[#FF8A00] group-hover:text-white transition-colors">
                                <Flame size={24} fill="currentColor" />
                            </div>
                            <span className="text-xs font-bold text-[#FF8A00] bg-[#FF8A00]/10 px-2.5 py-1 rounded-full border border-[#FF8A00]/20">{stats.studyStreak} days</span>
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-1">Study Streak</h3>
                        <p className="text-sm text-gray-500 font-medium">Keep the fire burning!</p>
                    </div>

                    {/* Rank Progress - Full Width */}
                    <div className="md:col-span-3 bg-gradient-to-br from-[#0052FF]/5 to-[#00FF85]/5 dark:from-[#0052FF]/10 dark:to-[#00FF85]/10 rounded-2xl p-8 border border-[#0052FF]/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                            <Trophy size={120} className={rankInfo.currentRank.color} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-end justify-between mb-6">
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white text-xl mb-2 flex items-center gap-2">
                                        Rank Progress
                                        <span className="bg-[#0052FF]/10 text-[#0052FF] text-xs px-2 py-0.5 rounded-md border border-[#0052FF]/20">Pro Level</span>
                                    </h3>
                                    <p className="text-gray-500 font-medium">
                                        <span className="text-[#0052FF] font-bold">{rankInfo.nextRank.threshold - currentUser.karma} points</span> needed to reach <span className={`font-bold ${rankInfo.nextRank.color?.replace('text-', 'text-')}`}>{rankInfo.nextRank.name}</span>
                                    </p>
                                </div>
                                <div className={`px-5 py-3 rounded-2xl ${rankInfo.currentRank.color} bg-white dark:bg-black/40 font-black text-xl shadow-lg border border-white/10`}>
                                    {rankInfo.currentRank.name}
                                </div>
                            </div>

                            <div className="w-full bg-gray-200 dark:bg-gray-800 h-4 rounded-full overflow-hidden mb-3 ring-1 ring-gray-900/5 dark:ring-white/10">
                                <div
                                    className="bg-gradient-to-r from-[#0052FF] to-[#00FF85] h-full rounded-full transition-all duration-1000 relative"
                                    style={{ width: `${rankInfo.progress}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                                </div>
                            </div>

                            <div className="flex justify-between text-xs text-gray-500 font-bold uppercase tracking-wider">
                                <span>Current: {rankInfo.currentRank.threshold} Spark Points</span>
                                <span className="text-[#0052FF]">{currentUser.karma} Spark Points</span>
                                <span>Next: {rankInfo.nextRank.threshold} Spark Points</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'activity' && (
                <div className="space-y-4 animate-fade-in-up">
                    {recentActivity.map((activity, idx) => (
                        <div key={activity.id || idx} className="bg-white dark:bg-[#111] rounded-2xl p-5 border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30 transition-all hover:bg-gray-50 dark:hover:bg-white/5 cursor-default">
                            <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${activity.type === 'upload' ? 'bg-[#0052FF]/10 text-[#0052FF]' : activity.type === 'answer' ? 'bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85]' : activity.type === 'question' ? 'bg-[#FF5555]/10 text-[#FF5555]' : 'bg-[#FF8A00]/10 text-[#FF8A00]'}`}>
                                    {activity.type === 'upload' && <BookOpen size={22} />}
                                    {activity.type === 'answer' && <MessageSquare size={22} />}
                                    {activity.type === 'question' && <HelpCircle size={22} />}
                                    {activity.type === 'upvote' && <Star size={22} />}
                                </div>
                                <div className="flex-1 pt-1">
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 text-lg">{activity.title}</h4>
                                    <p className="text-sm text-gray-500 font-medium">{activity.time}</p>
                                    {(activity as any).details && (
                                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{(activity as any).details}</p>
                                    )}
                                </div>
                                <div className="text-right pt-1">
                                    <div className="font-black text-[#00FF85] text-lg flex items-center gap-1 justify-end">
                                        <Zap size={14} className="text-yellow-400" fill="currentColor" />
                                        +{activity.karma}
                                    </div>
                                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Spark Points</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'achievements' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up">
                    {achievements.map((achievement) => (
                        <div
                            key={achievement.id}
                            className={`bg-white dark:bg-[#111] rounded-2xl p-6 border transition-all relative overflow-hidden group ${achievement.unlocked ? 'border-[#00FF85]/30 hover:border-[#00FF85]/50 hover:shadow-lg hover:shadow-green-500/10' : 'border-gray-200 dark:border-white/5 opacity-60 grayscale hover:opacity-80 hover:grayscale-0'}`}
                        >
                            {achievement.unlocked && <div className="absolute top-0 right-0 w-16 h-16 bg-[#00FF85]/10 rounded-bl-full -mr-8 -mt-8"></div>}

                            <div className="flex items-start gap-5 relative z-10">
                                <div className={`text-5xl drop-shadow-sm transform group-hover:scale-110 transition-transform duration-300 ${achievement.unlocked ? '' : 'opacity-50'}`}>
                                    {achievement.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-gray-900 dark:text-white text-lg">{achievement.name}</h4>
                                        {achievement.unlocked && <CheckCircle size={18} className="text-[#00FF85] fill-[#00FF85]/20" />}
                                    </div>
                                    <p className="text-sm text-gray-500 leading-snug">{achievement.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'referrals' && (
                <div className="animate-fade-in-up space-y-8">
                    {/* Hero Section */}
                    <div className="text-center max-w-2xl mx-auto mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-[#FF8A00] to-[#FFD700] rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-xl shadow-orange-500/20 mb-6 rotate-3">
                            🚀
                        </div>
                        <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-3">Invite Friends. <span className="text-[#0052FF]">Go Gold.</span></h2>
                        <p className="text-gray-500 text-lg">Help your classmates study smarter. Pass your exams together. Earn premium rewards.</p>
                    </div>

                    {/* Progress Card */}
                    <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] rounded-3xl p-8 relative overflow-hidden text-white shadow-2xl">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0052FF] rounded-full filter blur-[100px] opacity-20 -mr-20 -mt-20"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-2xl font-bold mb-2">Gold Theme Unlocking...</h3>
                                    <p className="text-gray-400">{currentUser.referralCount || 0} friends joined! Just {Math.max(0, 5 - (currentUser.referralCount || 0))} more for Gold Status.</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-4xl font-black text-[#FFD700]">{currentUser.referralCount || 0}<span className="text-2xl text-gray-500">/5</span></div>
                                    <div className="text-xs uppercase tracking-widest font-bold text-[#FFD700]">Referrals</div>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full h-6 bg-white/10 rounded-full overflow-hidden mb-8 backdrop-blur-sm border border-white/5">
                                <div className="h-full bg-gradient-to-r from-[#0052FF] via-[#00C6FF] to-[#FFD700] relative" style={{ width: `${Math.min(((currentUser.referralCount || 0) / 5) * 100, 100)}%` }}>
                                    <div className="absolute top-0 right-0 bottom-0 w-1 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                                </div>
                            </div>

                            {/* Rewards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#00FF85]/20 flex items-center justify-center text-[#00FF85]">⚡</div>
                                    <div>
                                        <div className="font-bold text-[#00FF85] flex items-center gap-1">
                                            <Zap size={12} className="text-yellow-400" fill="currentColor" />
                                            500 Spark Points
                                        </div>
                                        <div className="text-xs text-gray-400">per invite</div>
                                    </div>
                                </div>
                                <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center gap-3 opacity-50">
                                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">🤖</div>
                                    <div>
                                        <div className="font-bold">AI Summary</div>
                                        <div className="text-xs text-gray-400">at 3 invites</div>
                                    </div>
                                </div>
                                <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center gap-3 opacity-50">
                                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">👑</div>
                                    <div>
                                        <div className="font-bold">Gold Theme</div>
                                        <div className="text-xs text-gray-400">at 5 invites</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Link Section */}
                    <div className="bg-white dark:bg-[#111] rounded-3xl p-8 border border-gray-200 dark:border-white/5 shadow-lg">
                        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">Your Unique Invite Link</label>
                        <div className="flex gap-4">
                            <div className="flex-1 bg-gray-50 dark:bg-black/20 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl px-6 py-4 font-mono text-gray-600 dark:text-gray-400 flex items-center justify-between">
                                <span>mate-app.com/join?ref={currentUser.referralCode || 'MATE-User'}</span>
                                <Button variant="ghost" className="text-[#0052FF] hover:bg-[#0052FF]/10" onClick={() => navigator.clipboard.writeText(`mate-app.com/join?ref=${currentUser.referralCode || 'MATE-User'}`)}>COPY</Button>
                            </div>
                            <Button className="h-auto px-8 bg-[#0052FF] hover:bg-[#0040CC] lg:flex hidden items-center justify-center gap-2">
                                <Share2 size={20} /> Share
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Saved Tab Content */}
            {activeTab === 'saved' && (
                <div className="animate-fade-in-up">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Saved Materials</h3>

                    {(savedMaterialIds?.size || 0) > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {materials
                                .filter(m => savedMaterialIds.has(m.id))
                                .map(material => (
                                    <MaterialCard
                                        key={material.id}
                                        material={material}
                                        isSaved={true}
                                        isUpvoted={!!hasUpvoted[material.id]}
                                        onClick={onMaterialClick}
                                        onUpvote={onLike}
                                        onSave={onSave}
                                        currentUser={currentUser}
                                    />
                                ))
                            }
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-[#111] rounded-2xl p-12 text-center border border-gray-200 dark:border-white/5">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                <Bookmark size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No saved items yet</h3>
                            <p className="text-gray-500">Bookmark materials you want to revisit later.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
