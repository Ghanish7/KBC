export type GameStage = 
  | 'HOME' 
  | 'INSTRUCTIONS' 
  | 'FFF' 
  | 'FFF_WINNER' 
  | 'QUESTION_PREPARE' 
  | 'GAME' 
  | 'GAME_OVER' 
  | 'WINNER';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type Language = 'HI' | 'EN';

export interface Question {
  id: number;
  question: string;
  questionHi: string;
  options: string[];
  optionsHi: string[];
  correctAnswer: number; // 0, 1, 2, or 3
  prize: string;
  prizeAmount: number;
  explanation?: string;
  explanationHi?: string;
}

export interface FFFQuestion {
  id: number;
  question: string;
  questionHi: string;
  items: string[];
  itemsHi: string[];
  correctOrder: number[]; // e.g. [2, 0, 1, 3]
  explanation: string;
}

export interface LifelinesState {
  fiftyFifty: boolean; // true = available
  audiencePoll: boolean;
  phoneAFriend: boolean;
  askExpert: boolean;
}

export interface PrizeTier {
  level: number;
  amount: string;
  numericAmount: number;
  isSafeZone: boolean;
}

export interface Player {
  name: string;
  difficulty: Difficulty;
  language: Language;
  score: number;
  highestLevel: number;
  totalWinnings: string;
  totalWinningsAmount: number;
}

export interface AudiencePollResult {
  optionIndex: number;
  optionLabel: string;
  optionText: string;
  percentage: number;
}

export interface PhoneFriendResult {
  friendName: string;
  friendRole: string;
  confidence: number;
  suggestionText: string;
  suggestedOptionIndex: number;
}

export interface ExpertResult {
  expertName: string;
  expertTitle: string;
  advice: string;
  recommendedOptionIndex: number;
  confidence: string;
}
