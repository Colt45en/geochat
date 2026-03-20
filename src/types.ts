export type ChatMode = 'maps' | 'search' | 'pro';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  groundingChunks?: any[];
  mode?: ChatMode;
}

export interface Location {
  latitude: number;
  longitude: number;
}
