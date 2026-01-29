
export enum PushbackMode {
  LOGICAL = 'LOGICAL',
  DEVILS_ADVOCATE = 'DEVILS_ADVOCATE',
  FUTURE_YOU = 'FUTURE_YOU',
  WORST_CASE = 'WORST_CASE',
  PROBABILITY = 'PROBABILITY',
  FALSIFICATION = 'FALSIFICATION'
}

export interface ModeConfig {
  id: PushbackMode;
  label: string;
  icon: string;
  description: string;
}

export type ReflectionType = 'DISAGREE' | 'EXPOSED' | 'EVIDENCE' | 'CHANGED';

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface Interaction {
  id: string;
  timestamp: number;
  initialThought: string;
  confidence: number;
  mode: PushbackMode;
  messages: Message[];
  reflection?: {
    type: ReflectionType;
    comment: string;
  };
}

export interface HistoryData {
  interactions: Interaction[];
}
