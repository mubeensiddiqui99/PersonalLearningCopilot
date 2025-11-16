export type UserRole = 'STUDENT' | 'ADMIN';

export interface UserSummary {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
  subjects: string[];
  examDate: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: UserSummary;
}

export interface RagQueryRequest {
  question: string;
  topK?: number;
  documentIds?: string[];
  followUp?: boolean;
}

export interface RagSourceReference {
  documentId: string;
  chunkId: string;
  title: string;
  score: number;
  snippet: string;
}

export interface RagQueryResponse {
  answer: string;
  sources: RagSourceReference[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}
