export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export type HandLandmarks = Landmark[];

export enum AppMode {
  INTERPRETER = 'INTERPRETER',
  DIALOGUE = 'DIALOGUE',
  LEARNING = 'LEARNING',
  SOS = 'SOS'
}

export type Language = 'en' | 'hi';

export interface DetectedGesture {
  name: string;
  confidence: number;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'system';
  text: string;
  timestamp: Date;
  signData?: SignDefinition; // Added to carry sign info
}

export interface SignDefinition {
  id: string;
  name: string;
  name_hi: string;
  description: string;
  description_hi: string;
  category: 'basic' | 'emergency' | 'social';
  image: string;
}