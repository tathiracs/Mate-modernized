
export interface User {
  id: string;
  name: string;
  karma: number;
  badges: string[];
  role: 'student' | 'verified_student' | 'moderator';
  referralCode?: string;
  referralCount?: number;
  unlockedFeatures?: string[];
  university: string;
  joinedAt?: string;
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
  authorRole: 'student' | 'verified_student' | 'moderator';
  author?: User; // Optional for UI backward compatibility during refactor

  upvotes: number;
  downloadUrl: string; // In a real app, this is a Firebase Storage URL
  storagePath: string; // For deletion
  fileType: 'pdf' | 'docx' | 'txt' | 'jpg' | 'png';
  uploadDate: string;
  content: string; // Mock content for AI analysis
  tags: string[];
  groupId?: string; // Optional: If belongs to a group
  views?: number; // Number of times viewed
  downloads?: number; // Number of times downloaded
}

export interface RequestResponse {
  id: string;
  authorName: string;
  authorRole: 'student' | 'verified_student';
  content: string; // text answer or "Uploaded: [filename]"
  type: 'text' | 'file';
  upvotes: number;
  timestamp: string;
}

export interface Request {
  id: string;
  title: string;
  subject: string;
  bounty: number; // Karma points offered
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
