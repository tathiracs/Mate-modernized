import { ArrowDownRight, ArrowUpRight, Globe, School, Star, Trophy, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { getTopUniversities, getTopUsers } from '../services/userService';
import { User } from '../types';
import { getRankInfo } from '../utils/rankUtils';

interface LeaderboardViewProps {
  currentUserUniversity: string;
}

interface UniversityRanking {
  name: string;
  score: number;
  students: number;
  trend?: number;
  color?: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUserUniversity }) => {
  const [filter, setFilter] = useState<'global' | 'university' | 'uni_wars'>('global');
  const [leaders, setLeaders] = useState<User[]>([]);
  const [universities, setUniversities] = useState<UniversityRanking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch leaderboard data
  useEffect(() => {
    const fetchLeaderboardData = async () => {
      setIsLoading(true);
      try {
        if (filter === 'uni_wars') {
          const uniData = await getTopUniversities();
          // Add colors for universities
          const colors = [
            'from-[#7a0019] to-[#b30024]',
            'from-[#4b0082] to-[#7b68ee]',
            'from-[#8c1515] to-[#b83a3a]',
            'from-[#a31f34] to-[#d6334a]',
            'from-[#A51C30] to-[#ed1b34]',
            'from-[#0052FF] to-[#00C6FF]',
            'from-[#00FF85] to-[#00CC6A]',
            'from-[#FF8A00] to-[#FFD700]',
          ];
          setUniversities(uniData.map((uni, i) => ({
            ...uni,
            color: colors[i % colors.length],
            trend: Math.floor(Math.random() * 20) - 5 // Mock trend for now
          })));
        } else {
          const userData = await getTopUsers(20, filter === 'university' ? currentUserUniversity : undefined);
          setLeaders(userData);
        }
      } catch (error) {
        console.error('Error fetching leaderboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboardData();
  }, [filter, currentUserUniversity]);

  const displayedLeaders = leaders;
  const topThree = displayedLeaders.slice(0, 3);
  const rest = displayedLeaders.slice(3);

  // University Wars View
  if (filter === 'uni_wars') {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in pb-20">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-[#FF8A00]/10 text-[#FF8A00] animate-bounce-subtle">
            <Trophy size={32} fill="currentColor" />
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
            University Wars
          </h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            The battle for academic supremacy. See which campus rules the world.
          </p>
        </div>

        {/* Filter Toggle */}
        <div className="flex justify-center mb-12">
          <div className="bg-white/50 dark:bg-black/20 backdrop-blur-md p-1.5 rounded-2xl border border-gray-200 dark:border-white/10 flex gap-1 shadow-sm">
            <button onClick={() => setFilter('global')} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all hover:bg-gray-100 dark:hover:bg-white/5"><Globe size={16} className="inline mr-2" /> Global</button>
            <button onClick={() => setFilter('university')} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all hover:bg-gray-100 dark:hover:bg-white/5"><School size={16} className="inline mr-2" /> {currentUserUniversity.split(' ')[0]}</button>
            <button onClick={() => setFilter('uni_wars')} className="px-6 py-2.5 rounded-xl text-sm font-bold bg-[#FF8A00] text-white shadow-lg shadow-[#FF8A00]/20 transition-all"><Trophy size={16} className="inline mr-2" /> Uni Wars</button>
          </div>
        </div>

        <div className="grid gap-5">
          {universities.map((uni, index) => (
            <div key={uni.name} className="relative overflow-hidden bg-white/60 dark:bg-[#111]/60 backdrop-blur-sm border border-gray-200 dark:border-white/5 rounded-3xl p-6 flex items-center transition-all hover:scale-[1.02] hover:shadow-xl hover:border-[#FF8A00]/20 group">
              {/* Rank */}
              <div className={`w-14 text-3xl font-black italic ${index === 0 ? 'text-[#FFD700]' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-[#CD7F32]' : 'text-gray-200 dark:text-gray-800'}`}>#{index + 1}</div>

              {/* Logo/Icon */}
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${uni.color} flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-black/5 mr-6 group-hover:scale-110 transition-transform duration-300`}>
                {uni.name.charAt(0)}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 truncate">
                  {uni.name}
                  {index === 0 && <Crown className="text-[#FFD700] fill-[#FFD700] animate-pulse-glow" size={24} />}
                </h3>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/5 px-2.5 py-1 rounded-lg"><Users size={14} /> <span className="font-semibold text-gray-700 dark:text-gray-300">{uni.students.toLocaleString()}</span> Active</span>
                  <span className="flex items-center gap-1.5 bg-[#0052FF]/10 text-[#0052FF] px-2.5 py-1 rounded-lg"><Star size={14} className="fill-[#0052FF]" /> <span className="font-bold">{Math.floor(uni.score / 100)}</span> Contribs</span>
                </div>
              </div>

              {/* Score */}
              <div className="text-right pl-4">
                <div className="text-3xl font-black text-gray-900 dark:text-white font-mono tracking-tighter">{uni.score.toLocaleString()}</div>
                <div className={`text-sm font-bold flex items-center justify-end gap-1 ${uni.trend > 0 ? 'text-[#00FF85]' : 'text-red-500'}`}>
                  {uni.trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  {Math.abs(uni.trend)}%
                </div>
              </div>

              {/* Progress Bar Background for #1 */}
              {index === 0 && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#FFD700]/5 to-transparent pointer-events-none"></div>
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
        <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-[#FFD700]/10 text-[#FFD700] animate-bounce-subtle">
          <Trophy size={32} fill="currentColor" />
        </div>
        <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
          Hall of Fame
        </h2>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
          Legends of the semester. Compete, collaborate, and build your academic legacy.
        </p>
      </div>

      {/* Filter Toggle */}
      <div className="flex justify-center mb-16">
        <div className="bg-white/50 dark:bg-black/20 backdrop-blur-md p-1.5 rounded-2xl border border-gray-200 dark:border-white/10 flex gap-1 shadow-sm">
          <button
            onClick={() => setFilter('global')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${filter === 'global' ? 'bg-[#0052FF] text-white shadow-lg shadow-blue-500/25' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-2">
              <Globe size={16} /> Global
            </div>
          </button>
          <button
            onClick={() => setFilter('university')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${filter === 'university' ? 'bg-[#00FF85] text-black shadow-lg shadow-green-500/25' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-2">
              <School size={16} /> {currentUserUniversity.split(' ')[0]}
            </div>
          </button>
          <button
            onClick={() => setFilter('uni_wars')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${(filter as string) === 'uni_wars' ? 'bg-[#FF8A00] text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-2">
              <Trophy size={16} /> Uni Wars
            </div>
          </button>
        </div>
      </div>

      {/* Top 3 Podium - Improved */}
      <div className="flex flex-col md:flex-row justify-center items-end gap-6 mb-16 px-4">
        {/* 2nd Place */}
        {topThree[1] && (
          <div className="order-2 md:order-1 flex flex-col items-center group w-full md:w-auto">
            <div className="w-20 h-20 rounded-full border-4 border-gray-300 bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-2xl font-bold text-gray-500 mb-[-24px] z-10 relative shadow-lg group-hover:scale-110 transition-transform duration-300">
              {topThree[1].name.charAt(0)}
              <div className="absolute -bottom-2 bg-gray-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">LVL {Math.floor(topThree[1].karma / 1000)}</div>
            </div>
            <div className="bg-gradient-to-b from-gray-100 to-white dark:from-[#222] dark:to-[#111] border border-gray-200 dark:border-white/5 w-full md:w-36 h-48 rounded-t-3xl flex flex-col items-center pt-10 pb-4 shadow-xl relative overflow-hidden">
              <div className="text-4xl font-black text-gray-300 opacity-20 absolute top-2 right-2">#2</div>
              <div className="font-bold text-gray-900 dark:text-white mt-1 text-center text-sm px-2 truncate w-full">{topThree[1].name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">{topThree[1].university}</div>
              <div className="text-sm font-black text-gray-900 dark:text-gray-200 mt-auto bg-gray-100 dark:bg-white/10 px-3 py-1 rounded-lg">{topThree[1].karma.toLocaleString()} pts</div>
            </div>
          </div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <div className="order-1 md:order-2 flex flex-col items-center group w-full md:w-auto z-20">
            <div className="relative">
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[#FFD700] animate-bounce drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">
                <Crown size={40} fill="currentColor" />
              </div>
              <div className="w-28 h-28 rounded-full border-4 border-[#FFD700] bg-gradient-to-br from-[#FFD700] to-[#FFA500] flex items-center justify-center text-4xl font-bold text-white mb-[-30px] z-10 relative shadow-[0_0_30px_rgba(255,215,0,0.4)] group-hover:scale-110 transition-transform duration-300">
                {topThree[0].name.charAt(0)}
                <div className="absolute -bottom-3 bg-[#FFD700] text-black text-xs px-2.5 py-0.5 rounded-full font-bold border-2 border-white dark:border-[#111]">LVL {Math.floor(topThree[0].karma / 1000)}</div>
              </div>
            </div>
            <div className="bg-gradient-to-b from-[#FFD700]/20 to-white dark:from-[#FFD700]/10 dark:to-[#111] border border-[#FFD700]/30 w-full md:w-48 h-64 rounded-t-3xl flex flex-col items-center pt-12 pb-6 shadow-2xl shadow-[#FFD700]/10 relative overflow-hidden backdrop-blur-sm">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay"></div>
              <div className="text-6xl font-black text-[#FFD700] opacity-10 absolute top-4 right-4">1</div>

              <div className="font-bold text-gray-900 dark:text-white mt-2 text-lg text-center px-4 truncate w-full">{topThree[0].name}</div>
              <div className="text-xs text-[#FF8A00] font-bold mb-3">{topThree[0].university}</div>

              <div className="mt-auto flex flex-col items-center gap-2 w-full px-4">
                <div className="text-xl font-black text-[#FFD700] drop-shadow-sm">{topThree[0].karma.toLocaleString()} pts</div>
                <span className="w-full text-center px-3 py-1.5 bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20">{topThree[0].badges && topThree[0].badges.length > 0 ? topThree[0].badges[0] : getRankInfo(topThree[0].karma).currentRank.name}</span>
              </div>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <div className="order-3 flex flex-col items-center group w-full md:w-auto">
            <div className="w-20 h-20 rounded-full border-4 border-[#CD7F32] bg-[#CD7F32]/10 flex items-center justify-center text-2xl font-bold text-[#CD7F32] mb-[-24px] z-10 relative shadow-lg group-hover:scale-110 transition-transform duration-300">
              {topThree[2].name.charAt(0)}
              <div className="absolute -bottom-2 bg-[#CD7F32] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">LVL {Math.floor(topThree[2].karma / 1000)}</div>
            </div>
            <div className="bg-gradient-to-b from-[#CD7F32]/10 to-white dark:from-[#CD7F32]/10 dark:to-[#111] border border-[#CD7F32]/30 w-full md:w-36 h-40 rounded-t-3xl flex flex-col items-center pt-10 pb-4 shadow-xl relative overflow-hidden">
              <div className="text-4xl font-black text-[#CD7F32] opacity-20 absolute top-2 right-2">#3</div>
              <div className="font-bold text-gray-900 dark:text-white mt-1 text-center text-sm px-2 truncate w-full">{topThree[2].name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">{topThree[2].university}</div>
              <div className="text-sm font-black text-gray-900 dark:text-gray-200 mt-auto bg-gray-100 dark:bg-white/10 px-3 py-1 rounded-lg">{topThree[2].karma.toLocaleString()} pts</div>
            </div>
          </div>
        )}
      </div>

      {/* List - Improved */}
      <div className="space-y-3 max-w-3xl mx-auto">
        {rest.map((user, index) => (
          <div key={user.id} className="flex items-center justify-between p-4 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl hover:border-[#0052FF]/50 hover:shadow-lg transition-all group cursor-default">
            <div className="flex items-center gap-5">
              <span className="font-mono text-gray-400 w-8 text-center font-bold text-lg group-hover:text-[#0052FF] transition-colors">#{index + 4}</span>
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-gray-100 to-gray-200 dark:from-white/10 dark:to-white/5 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold text-lg border border-white dark:border-white/10 shadow-sm">
                  {user.name.charAt(0)}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-white dark:bg-[#222] border border-gray-100 dark:border-white/10 text-[10px] font-bold px-1.5 rounded-md text-gray-500">
                  L{Math.floor(user.karma / 1000)}
                </div>
              </div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white text-lg">{user.name}</div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <span>{user.university}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="text-[#0052FF] font-medium">{user.badges && user.badges.length > 0 ? user.badges[0] : getRankInfo(user.karma).currentRank.name}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono font-black text-[#0052FF] dark:text-[#00FF85] text-lg">
                {user.karma.toLocaleString()}
              </div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Karma Points</div>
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
