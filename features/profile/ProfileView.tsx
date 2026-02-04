import {
    BookOpen,
    Calendar,
    Camera,
    CheckCircle,
    Crown,
    Edit3,
    Flame,
    MessageSquare,
    Settings,
    Share2,
    Star,
    TrendingUp,
    Trophy
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { User } from '../../types';
import { getRankInfo } from '../../utils/rankUtils';

interface ProfileViewProps {
    currentUser: User;
    userKarma: number;
    onShowYearReview: () => void;
    lang: Language;
}

export const ProfileView = ({ currentUser, userKarma, onShowYearReview, lang }: ProfileViewProps) => {
    const t = TRANSLATIONS[lang];
    const rankInfo = getRankInfo(userKarma);
    const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'achievements'>('overview');

    // Mock data for enhanced profile
    const stats = {
        uploads: 12,
        helpfulAnswers: 45,
        studyStreak: 7,
        totalViews: 2340,
        followers: 89,
        following: 34
    };

    const recentActivity = [
        { type: 'upload', title: 'Advanced Calculus Notes', time: '2 hours ago', karma: 150 },
        { type: 'answer', title: 'Helped with Quantum Physics question', time: '5 hours ago', karma: 100 },
        { type: 'upvote', title: 'Received 10 upvotes on Chemistry notes', time: '1 day ago', karma: 200 }
    ];

    const achievements = [
        { id: 1, name: 'First Upload', description: 'Uploaded your first material', icon: '🎯', unlocked: true },
        { id: 2, name: 'Helper', description: 'Answered 10 questions', icon: '🤝', unlocked: true },
        { id: 3, name: 'Popular', description: 'Got 100 upvotes', icon: '⭐', unlocked: true },
        { id: 4, name: 'Streak Master', description: '7 day study streak', icon: '🔥', unlocked: true },
        { id: 5, name: 'Top Contributor', description: 'Be in top 10 leaderboard', icon: '👑', unlocked: false },
        { id: 6, name: 'Mentor', description: 'Help 100 students', icon: '🎓', unlocked: false }
    ];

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

                            {/* Stats Row */}
                            <div className="flex flex-wrap gap-6 justify-center md:justify-start text-sm">
                                <div className="text-center">
                                    <div className="font-bold text-xl text-gray-900 dark:text-white">{stats.followers}</div>
                                    <div className="text-gray-500">Followers</div>
                                </div>
                                <div className="text-center">
                                    <div className="font-bold text-xl text-gray-900 dark:text-white">{stats.following}</div>
                                    <div className="text-gray-500">Following</div>
                                </div>
                                <div className="text-center">
                                    <div className="font-bold text-xl text-[#FF8A00]">{userKarma.toLocaleString()}</div>
                                    <div className="text-gray-500">Karma</div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-3 w-full md:w-auto">
                            <Button variant="outline" onClick={onShowYearReview} className="w-full md:w-auto">
                                <Calendar size={18} className="mr-2" /> {t.profile.yearReview}
                            </Button>
                            <div className="flex gap-2">
                                <Button variant="ghost" className="flex-1">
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
            <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-white/10">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'overview' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Overview
                    {activeTab === 'overview' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'activity' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Activity
                    {activeTab === 'activity' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('achievements')}
                    className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'achievements' ? 'text-[#0052FF]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Achievements
                    {activeTab === 'achievements' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF]"></div>}
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Stats Cards */}
                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#0052FF]/10 flex items-center justify-center text-[#0052FF]">
                                <BookOpen size={24} />
                            </div>
                            <TrendingUp size={20} className="text-green-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stats.uploads}</h3>
                        <p className="text-sm text-gray-500">Total Uploads</p>
                    </div>

                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#00FF85]/30 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#00FF85]/10 flex items-center justify-center text-[#00CC6A] dark:text-[#00FF85]">
                                <MessageSquare size={24} />
                            </div>
                            <TrendingUp size={20} className="text-green-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stats.helpfulAnswers}</h3>
                        <p className="text-sm text-gray-500">Helpful Answers</p>
                    </div>

                    <div className="bg-white dark:bg-[#111] rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-[#FF8A00]/30 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-[#FF8A00]/10 flex items-center justify-center text-[#FF8A00]">
                                <Flame size={24} />
                            </div>
                            <span className="text-xs font-bold text-[#FF8A00] bg-[#FF8A00]/10 px-2 py-1 rounded-full">{stats.studyStreak} days</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Study Streak</h3>
                        <p className="text-sm text-gray-500">Keep it up!</p>
                    </div>

                    {/* Rank Progress - Full Width */}
                    <div className="md:col-span-3 bg-gradient-to-br from-[#0052FF]/5 to-[#00FF85]/5 dark:from-[#0052FF]/10 dark:to-[#00FF85]/10 rounded-2xl p-6 border border-[#0052FF]/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Trophy size={80} className={rankInfo.currentRank.color} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">Rank Progress</h3>
                                    <p className="text-sm text-gray-500">
                                        {rankInfo.nextRank.threshold - userKarma} points to {rankInfo.nextRank.name}
                                    </p>
                                </div>
                                <div className={`px-4 py-2 rounded-xl ${rankInfo.currentRank.color} bg-white dark:bg-black/20 font-bold text-lg`}>
                                    {rankInfo.currentRank.name}
                                </div>
                            </div>

                            <div className="w-full bg-gray-200 dark:bg-gray-800 h-3 rounded-full overflow-hidden mb-2">
                                <div
                                    className="bg-gradient-to-r from-[#0052FF] to-[#00FF85] h-full rounded-full transition-all duration-1000 relative"
                                    style={{ width: `${rankInfo.progress}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                </div>
                            </div>

                            <div className="flex justify-between text-xs text-gray-500 font-medium">
                                <span>{rankInfo.currentRank.threshold} pts</span>
                                <span className="font-bold text-[#0052FF]">{userKarma} pts</span>
                                <span>{rankInfo.nextRank.threshold} pts</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'activity' && (
                <div className="space-y-4">
                    {recentActivity.map((activity, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#111] rounded-2xl p-5 border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30 transition-all">
                            <div className="flex items-start gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.type === 'upload' ? 'bg-[#0052FF]/10 text-[#0052FF]' : activity.type === 'answer' ? 'bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85]' : 'bg-[#FF8A00]/10 text-[#FF8A00]'}`}>
                                    {activity.type === 'upload' && <BookOpen size={20} />}
                                    {activity.type === 'answer' && <MessageSquare size={20} />}
                                    {activity.type === 'upvote' && <Star size={20} />}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-1">{activity.title}</h4>
                                    <p className="text-sm text-gray-500">{activity.time}</p>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-[#00FF85]">+{activity.karma}</div>
                                    <div className="text-xs text-gray-500">Karma</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'achievements' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {achievements.map((achievement) => (
                        <div
                            key={achievement.id}
                            className={`bg-white dark:bg-[#111] rounded-2xl p-6 border transition-all ${achievement.unlocked ? 'border-[#00FF85]/30 hover:border-[#00FF85]/50' : 'border-gray-200 dark:border-white/5 opacity-60'}`}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`text-4xl ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                                    {achievement.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-gray-900 dark:text-white">{achievement.name}</h4>
                                        {achievement.unlocked && <CheckCircle size={16} className="text-[#00FF85]" />}
                                    </div>
                                    <p className="text-sm text-gray-500">{achievement.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
