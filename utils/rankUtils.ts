import { RANKS } from '../constants/gamification';

export interface RankInfo {
    currentRank: typeof RANKS[number];
    nextRank: typeof RANKS[number] | { name: string; threshold: number; color: string };
    progress: number;
}

export const getRankInfo = (karma: number): RankInfo => {
    let currentRank = RANKS[0];
    let nextRank: typeof RANKS[number] | { name: string; threshold: number; color: string } = RANKS[RANKS.length - 1];

    for (let i = 0; i < RANKS.length; i++) {
        if (karma >= RANKS[i].threshold) {
            currentRank = RANKS[i];
            nextRank = RANKS[i + 1] || { name: "Max Level", threshold: karma * 1.5, color: "text-white" };
        }
    }

    const progress = Math.min(100, Math.max(0, ((karma - currentRank.threshold) / (nextRank.threshold - currentRank.threshold)) * 100));

    return { currentRank, nextRank, progress };
};
