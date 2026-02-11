import { Group, Material, Request, User } from '../types';

export const currentUser: User = {
    id: 'u1',
    name: 'Alex Chen',
    karma: 1240,
    badges: ['Math Wizard', 'Top Contributor'],
    role: 'verified_student',
    university: 'Stanford University',
    referralCode: 'MATE-KA38',
    referralCount: 2,
    unlockedFeatures: []
};

export const mockGroups: Group[] = [
    {
        id: 'g1',
        name: 'CS 301: Algorithms',
        description: 'Study group for the midterm and final project. Sharing code snippets and diagram notes.',
        memberCount: 14,
        isPrivate: false,
        themeColor: '#0052FF'
    },
    {
        id: 'g2',
        name: 'Late Night Physics',
        description: 'For those who only start studying after 10 PM. Focus on Quantum Mechanics.',
        memberCount: 6,
        isPrivate: true,
        themeColor: '#FF8A00'
    }
];

export const mockMaterialsData: Material[] = [
    {
        id: 'm1',
        title: 'Advanced Calculus: Limits & Derivatives',
        subject: 'Mathematics',
        description: 'Comprehensive notes from Prof. Smith\'s lecture on Week 4. Includes practice problems.',
        authorId: 'u1',
        authorName: 'Alex Chen',
        authorUniversity: 'Stanford University',
        authorRole: 'verified_student',
        storagePath: 'materials/calc_limits.pdf',
        author: { id: 'u1', name: 'Alex Chen', karma: 1240, badges: ['Math Wizard'], role: 'verified_student', university: 'Stanford University' },
        upvotes: 142,
        downloadUrl: '#',
        fileType: 'pdf',
        uploadDate: '2 hrs ago',
        tags: ['Calc II', 'Week 4'],
        content: `Calculus is the mathematical study of continuous change...`
    },
    {
        id: 'm2',
        title: 'Organic Chemistry: Reaction Mechanisms',
        subject: 'Chemistry',
        description: 'Detailed breakdown of SN1 vs SN2 reactions with color-coded diagrams.',
        authorId: 'u3',
        authorName: 'Dr. Chemistry',
        authorUniversity: 'MIT',
        authorRole: 'verified_student',
        storagePath: 'materials/ochem_mech.pdf',
        author: { id: 'u3', name: 'Dr. Chemistry', karma: 3000, badges: ['Reliable Source'], role: 'verified_student', university: 'MIT' },
        upvotes: 89,
        downloadUrl: '#',
        fileType: 'pdf',
        uploadDate: '5 hrs ago',
        tags: ['O-Chem', 'Reactions'],
        content: "Organic chemistry content placeholder..."
    },
    {
        id: 'm3',
        title: 'Macroeconomics 101 Cheat Sheet',
        subject: 'Economics',
        description: 'One-page summary of all key formulas for the midterm.',
        authorId: 'u4',
        authorName: 'EconBro',
        authorUniversity: 'Stanford University',
        authorRole: 'student',
        storagePath: 'materials/macro_cheat.pdf',
        author: { id: 'u4', name: 'EconBro', karma: 45, badges: [], role: 'student', university: 'Stanford University' },
        upvotes: 215,
        downloadUrl: '#',
        fileType: 'pdf',
        uploadDate: '1 day ago',
        tags: ['Midterm', 'Summary'],
        content: "Economics content placeholder..."
    }
];

export const initialRequestsData: Request[] = [
    {
        id: 'r1',
        title: 'Need Physics 201 Lab Report Template',
        subject: 'Physics',
        bounty: 50,
        requesterName: 'Tom H.',
        status: 'open',
        type: 'material',
        description: 'I missed the lab last week due to illness. Does anyone have the template or an example report for the pendulum experiment?',
        responses: []
    },
    {
        id: 'r2',
        title: 'Explain the difference between Baroque and Renaissance art',
        subject: 'Art History',
        bounty: 30,
        requesterName: 'Lisa M.',
        status: 'open',
        type: 'question',
        description: 'I keep getting them mixed up. Can someone give me 3 key visual differences? I need this for my essay due tomorrow!',
        responses: [
            {
                id: 'resp1',
                authorName: 'ArtFan99',
                authorRole: 'student',
                content: 'Renaissance is about stability and calm (triangular compositions). Baroque is about motion and emotion (diagonal compositions).',
                type: 'text',
                upvotes: 5,
                timestamp: '1 hr ago'
            }
        ]
    }
];
