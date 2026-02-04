
import React, { useState } from 'react';
import { Trophy, Medal, School, Globe, Star, TrendingUp, ArrowUpRight, ArrowDownRight, Users } from 'lucide-react';
import { User } from '../types';

interface LeaderboardViewProps {
  currentUserUniversity: string;
}

const MOCK_LEADERS = [
  { id: '1', name: 'Alex Chen', university: 'Stanford University', karma: 15420, badge: 'The Wizard', rank: 1 },
  { id: '2', name: 'Sarah Miller', university: 'MIT', karma: 14200, badge: 'Quiz Master', rank: 2 },
  { id: '3', name: 'James Johnson', university: 'Stanford University', karma: 12150, badge: 'Note Ninja', rank: 3 },
  { id: '4', name: 'Emily Zhang', university: 'Harvard', karma: 9800, badge: 'Scholar', rank: 4 },
  { id: '5', name: 'Michael Brown', university: 'Stanford University', karma: 8500, badge: 'Helper', rank: 5 },
  { id: '6', name: 'David Lee', university: 'MIT', karma: 7200, badge: 'Rookie', rank: 6 },
];

const MOCK_UNIVERSITIES = [
  { id: 'u1', name: 'University of Moratuwa', score: 45200, trend: 15, color: 'from-[#7a0019] to-[#b30024]', students: 1240 }, 
  { id: 'u2', name: 'University of Colombo', score: 41500, trend: 8, color: 'from-[#4b0082] to-[#7b68ee]', students: 980 },
  { id: 'u3', name: 'Stanford University', score: 38900, trend: -2, color: 'from-[#8c1515] to-[#b83a3a]', students: 3100 },
  { id: 'u4', name: 'MIT', score: 36000, trend: 5, color: 'from-[#a31f34] to-[#d6334a]', students: 2800 },
  { id: 'u5', name: 'Harvard', score: 32400, trend: 1, color: 'from-[#A51C30] to-[#ed1b34]', students: 3050 },
];

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUserUniversity }) => {
  const [filter, setFilter] = useState<'global' | 'university' | 'uni_wars'>('global');

  const displayedLeaders = filter === 'university' 
    ? MOCK_LEADERS.filter(l => l.university === currentUserUniversity).sort((a,b) => b.karma - a.karma)
    : MOCK_LEADERS;

  const topThree = displayedLeaders.slice(0, 3);
  const rest = displayedLeaders.slice(3);

  // University Wars View
  if (filter === 'uni_wars') {
    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in pb-20">
            <div className="text-center mb-10">
                <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-3 flex items-center justify-center gap-3">
                <Trophy className="text-[#FF8A00] fill-[#FF8A00]" size={36} /> 
                University Wars
                </h2>
                <p className="text-gray-500 dark:text-gray-400">Which campus rules the academic world this week?</p>
            </div>

            {/* Filter Toggle */}
            <div className="flex justify-center mb-12">
                <div className="bg-gray-100 dark:bg-white/5 p-1 rounded-xl flex gap-1">
                <button onClick={() => setFilter('global')} className="px-6 py-2 rounded-lg text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all"><Globe size={16} className="inline mr-2" /> Global Elite</button>
                <button onClick={() => setFilter('university')} className="px-6 py-2 rounded-lg text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all"><School size={16} className="inline mr-2" /> {currentUserUniversity.split(' ')[0]}</button>
                <button onClick={() => setFilter('uni_wars')} className="px-6 py-2 rounded-lg text-sm font-bold bg-white dark:bg-[#222] text-[#FF8A00] shadow-sm transition-all"><Trophy size={16} className="inline mr-2" /> Uni Wars</button>
                </div>
            </div>

            <div className="grid gap-4">
                {MOCK_UNIVERSITIES.map((uni, index) => (
                    <div key={uni.id} className="relative overflow-hidden bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl p-6 flex items-center transition-all hover:scale-[1.01] hover:shadow-xl group">
                        {/* Rank */}
                        <div className="w-12 text-2xl font-black text-gray-300 dark:text-gray-700 italic">#{index + 1}</div>
                        
                        {/* Logo/Icon */}
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${uni.color} flex items-center justify-center text-white text-xl font-bold shadow-lg mr-6`}>
                            {uni.name.charAt(0)}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                {uni.name}
                                {index === 0 && <Crown className="text-[#FFD700] fill-[#FFD700]" size={20} />}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                <span className="flex items-center gap-1"><Users size={14} /> {uni.students.toLocaleString()} Active</span>
                                <span className="flex items-center gap-1 text-[#0052FF]"><Star size={14} /> {Math.floor(uni.score / 100)} Contributions</span>
                            </div>
                        </div>

                        {/* Score */}
                        <div className="text-right">
                            <div className="text-2xl font-black text-gray-900 dark:text-white font-mono">{uni.score.toLocaleString()}</div>
                            <div className={`text-sm font-bold flex items-center justify-end gap-1 ${uni.trend > 0 ? 'text-[#00FF85]' : 'text-red-500'}`}>
                                {uni.trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                {Math.abs(uni.trend)}% this week
                            </div>
                        </div>

                        {/* Progress Bar Background for #1 */}
                        {index === 0 && (
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#FFD700] to-transparent opacity-50"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in pb-20">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-3 flex items-center justify-center gap-3">
          <Trophy className="text-[#FF8A00] fill-[#FF8A00]" size={36} /> 
          Hall of Fame
        </h2>
        <p className="text-gray-500 dark:text-gray-400">Legends of the semester. Build your legacy.</p>
      </div>

      {/* Filter Toggle */}
      <div className="flex justify-center mb-12">
        <div className="bg-gray-100 dark:bg-white/5 p-1 rounded-xl flex gap-1">
          <button 
            onClick={() => setFilter('global')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'global' ? 'bg-white dark:bg-[#222] text-[#0052FF] shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
          >
            <div className="flex items-center gap-2">
              <Globe size={16} /> Global Elite
            </div>
          </button>
          <button 
            onClick={() => setFilter('university')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'university' ? 'bg-white dark:bg-[#222] text-[#00FF85] shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
          >
            <div className="flex items-center gap-2">
              <School size={16} /> {currentUserUniversity.split(' ')[0]}
            </div>
          </button>
          <button 
            onClick={() => setFilter('uni_wars')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'uni_wars' ? 'bg-white dark:bg-[#222] text-[#FF8A00] shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
          >
            <div className="flex items-center gap-2">
              <Trophy size={16} /> Uni Wars
            </div>
          </button>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="flex flex-col md:flex-row justify-center items-end gap-6 mb-12">
        {/* 2nd Place */}
        {topThree[1] && (
          <div className="order-2 md:order-1 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full border-4 border-gray-300 bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-2xl font-bold text-gray-500 mb-[-20px] z-10 relative">
              {topThree[1].name.charAt(0)}
            </div>
            <div className="bg-gradient-to-b from-gray-100 to-white dark:from-[#222] dark:to-[#111] border-t-4 border-gray-300 w-32 h-40 rounded-t-2xl flex flex-col items-center pt-8 pb-4 shadow-xl">
              <div className="text-2xl font-bold text-gray-400">#2</div>
              <div className="font-bold text-gray-900 dark:text-white mt-1 text-center text-sm px-2">{topThree[1].name}</div>
              <div className="text-xs text-gray-500 font-mono mt-1">{topThree[1].karma.toLocaleString()} pts</div>
            </div>
          </div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <div className="order-1 md:order-2 flex flex-col items-center">
            <div className="relative">
               <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[#FFD700] animate-bounce">
                 <Trophy size={32} fill="currentColor" />
               </div>
               <div className="w-24 h-24 rounded-full border-4 border-[#FFD700] bg-[#FFD700]/10 flex items-center justify-center text-3xl font-bold text-[#FFD700] mb-[-25px] z-10 relative shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                 {topThree[0].name.charAt(0)}
               </div>
            </div>
            <div className="bg-gradient-to-b from-[#FFD700]/10 to-white dark:from-[#FFD700]/10 dark:to-[#111] border-t-4 border-[#FFD700] w-40 h-52 rounded-t-2xl flex flex-col items-center pt-10 pb-4 shadow-2xl shadow-[#FFD700]/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="text-3xl font-bold text-[#FFD700]">#1</div>
              <div className="font-bold text-gray-900 dark:text-white mt-2 text-lg text-center px-2">{topThree[0].name}</div>
              <div className="text-sm text-[#FF8A00] font-mono mt-1 font-bold">{topThree[0].karma.toLocaleString()} pts</div>
              <span className="mt-2 px-3 py-1 bg-[#FFD700] text-black text-xs font-bold rounded-full">{topThree[0].badge}</span>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <div className="order-3 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full border-4 border-[#CD7F32] bg-[#CD7F32]/10 flex items-center justify-center text-2xl font-bold text-[#CD7F32] mb-[-20px] z-10 relative">
              {topThree[2].name.charAt(0)}
            </div>
            <div className="bg-gradient-to-b from-[#CD7F32]/10 to-white dark:from-[#CD7F32]/10 dark:to-[#111] border-t-4 border-[#CD7F32] w-32 h-32 rounded-t-2xl flex flex-col items-center pt-8 pb-4 shadow-xl">
              <div className="text-2xl font-bold text-[#CD7F32]">#3</div>
              <div className="font-bold text-gray-900 dark:text-white mt-1 text-center text-sm px-2">{topThree[2].name}</div>
              <div className="text-xs text-gray-500 font-mono mt-1">{topThree[2].karma.toLocaleString()} pts</div>
            </div>
          </div>
        )}
      </div>

      {/* List */}
      <div className="space-y-3">
        {rest.map((user, index) => (
          <div key={user.id} className="flex items-center justify-between p-4 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-xl hover:border-[#0052FF]/50 transition-all group">
            <div className="flex items-center gap-4">
              <span className="font-mono text-gray-400 w-6 text-center font-bold text-lg">{index + 4}</span>
              <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold">
                {user.name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">{user.name}</div>
                <div className="text-xs text-gray-500">{user.university} • {user.badge}</div>
              </div>
            </div>
            <div className="font-mono font-bold text-[#0052FF] dark:text-[#00FF85]">
              {user.karma.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Crown icon for University Wars
function Crown(props: any) {
    return (
        <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        >
        <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
        </svg>
    )
}
