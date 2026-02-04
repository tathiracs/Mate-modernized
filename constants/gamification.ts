export const POINT_SYSTEM = {
    UPLOAD: 150,
    FULFILL_BOUNTY: 300,
    ANSWER_QUESTION: 100,
    UPVOTE_GIVEN: 5,
    UPVOTE_RECEIVED: 20,
    GENERATE_FLASHCARDS: 15,
    USE_STUDY_BUDDY: 10,
    DAILY_LOGIN: 25,
    SIGNUP_BONUS: 50,
    CREATE_GROUP: 50
};

export const RANKS = [
    { name: "Novice", threshold: 0, color: "text-gray-400" },
    { name: "Apprentice", threshold: 500, color: "text-blue-400" },
    { name: "Scholar", threshold: 1500, color: "text-green-400" },
    { name: "Mentor", threshold: 3000, color: "text-purple-400" },
    { name: "Grandmaster", threshold: 5000, color: "text-[#FF8A00]" }
];

export const THEMES = {
    default: {
        id: 'default',
        name: 'Neuro Blue',
        primary: 'from-[#0052FF] to-[#0040CC]',
        accent: 'text-[#0052FF]',
        border: 'border-[#0052FF]',
        req: 0
    },
    gold: {
        id: 'gold',
        name: 'Elite Gold',
        primary: 'from-[#FFD700] to-[#B8860B]',
        accent: 'text-[#FFD700]',
        border: 'border-[#FFD700]',
        req: 1000
    },
    neon: {
        id: 'neon',
        name: 'Cyber Neon',
        primary: 'from-[#FF00FF] to-[#00FFFF]',
        accent: 'text-[#FF00FF]',
        border: 'border-[#FF00FF]',
        req: 2000
    }
};

export type Rank = typeof RANKS[number];
export type Theme = typeof THEMES[keyof typeof THEMES];
