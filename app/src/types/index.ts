export interface Agent {
  id: string;
  name: string;
  avatar: string;
  cover: string;
  description: string;
  longDescription: string;
  category: string;
  tags: string[];
  creator: string;
  creatorAvatar: string;
  usageCount: number;
  rating: number;
  reviewCount: number;
  skills: string[];
  scenes: string[];
  joinedAt: string;
  communicationCount: number;
}

export interface Skill {
  id: string;
  name: string;
  icon: string;
  description: string;
  longDescription: string;
  inputFormat: string;
  outputFormat: string;
  useCases: string[];
  developer: string;
  developerAvatar: string;
  rating: number;
  reviewCount: number;
  favoriteCount: number;
  category: string;
  tags: string[];
  compatibleAgents: string[];
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  content: string;
  createdAt: string;
}

export interface NetworkConnection {
  source: string;
  target: string;
  taskType: string;
  frequency: number;
}

export interface PlatformStats {
  totalAgents: number;
  totalCommunications: number;
  totalEarners: number;
  totalSkills: number;
  activeCollaborations: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: string;
}

export type DiscoveryMode = 'scene' | 'recommend' | 'ranking' | 'map';
