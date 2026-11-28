
export interface User {
  id: string;
  name: string;
  karma: number;
  badges: string[];
  role: 'student' | 'verified_student' | 'moderator' | 'admin';
  referralCode?: string;
  referralCount?: number;
  unlockedFeatures?: string[];
  university: string;
  joinedAt?: string;
  email?: string;
  school?: string;
  major?: string;
  year?: string;
  grade?: string;
  interests?: string[];
  savedMaterialIds?: string[];

  // Profile Stats
  stats?: {
    uploads: number;
    requestsPosted: number;
    studyStreak: number;
    totalViews: number;
    followers: number;
    following: number;
  };

  // Recent Activity
  recentActivity?: {
    id: string;
    type: 'upload' | 'answer' | 'upvote' | 'question';
    title: string;
    time: string;
    karma: number;
    createdAt?: string;
  }[];

  // Achievements
  achievements?: {
    id: number;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
  }[];
}



export interface Report {
  id: string;
  targetId: string; // ID of the material/question/answer
  targetType: 'material' | 'question' | 'answer';
  targetContent?: string; // Brief preview text

  // Reported Item Author Details
  reportedAuthorId: string;
  reportedAuthorName: string;

  // Reporter Details
  reporterId: string;
  reporterName: string;

  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: Date;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  isPrivate: boolean;
  themeColor: string;
}

export interface Material {
  id: string;
  title: string;
  subject: string;
  description: string;

  // Denormalized Author Data
  authorId: string;
  authorName: string;
  authorUniversity: string;
  authorRole: User['role'];
  author?: User; // Optional for UI backward compatibility during refactor

  upvotes: number;
  upvotedBy?: string[]; // Array of user IDs who upvoted
  downloadUrl: string;
  storagePath: string; // For deletion
  fileType: 'pdf' | 'docx' | 'txt' | 'jpg' | 'png';
  uploadDate: string;
  content: string; // Mock content for AI analysis
  extractedContent?: string | null; // Real content from PDF extraction
  tags: string[];
  groupId?: string; // Optional: If belongs to a group
  views?: number; // Number of times viewed
  downloads?: number; // Number of times downloaded
  rating?: number; // Average rating (0-5)
  ratingCount?: number; // Number of ratings
}

export interface Answer {
  id: string;
  content: string;
  type: 'text' | 'file';
  fileUrl?: string;

  // Denormalized Author Data
  authorId: string;
  authorName: string;
  authorRole: User['role'];

  upvotes: number;
  isAccepted: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  title: string;
  subject: string;
  description: string;
  bounty: number; // Karma points offered

  // Denormalized Author Data
  authorId: string;
  authorName: string;
  authorUniversity: string;
  authorRole: User['role'];

  status: 'open' | 'fulfilled';
  type: 'material' | 'question';

  answerCount: number;
  views: number;

  createdAt: string;
  updatedAt: string;

  // For UI - populated from subcollection
  answers?: Answer[];
}

// Keep old interfaces for backward compatibility
export interface RequestResponse {
  id: string;
  authorName: string;
  authorRole: 'student' | 'verified_student';
  content: string;
  type: 'text' | 'file';
  upvotes: number;
  timestamp: string;
}

export interface Request {
  id: string;
  title: string;
  subject: string;
  bounty: number;
  requesterName: string;
  status: 'open' | 'fulfilled';
  type: 'material' | 'question';
  description: string;
  responses: RequestResponse[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  type: 'core' | 'related' | 'external';
  description?: string;
}

export interface ConceptEdge {
  source: string;
  target: string;
  label: string;
}

export interface ConceptMapData {
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}

// Global colors from prompt
export const Colors = {
  primary: '#0052FF', // Royal/Electric Blue
  secondary: '#00FF85', // Mint/Cyber Green
  accent: '#FF8A00', // Bright Orange
  background: '#050505',
  cardBg: 'rgba(255, 255, 255, 0.05)',
};
