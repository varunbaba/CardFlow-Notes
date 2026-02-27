export interface User {
  id: string;
  name: string;
  role: 'admin' | 'user';
  color: string; // Tailwind color class for avatar
}

export interface Settings {
  enableGlobalUnlock: boolean;
  enableListUnlock: boolean;
}

export interface Card {
  id: string;
  title: string;
  content: string;
  columnId: string;
  color: string; // Hex or Tailwind class reference
  createdAt: number;
  dueDate?: number;
  pin?: string; // 4 digit pin for security
  ownerId?: string; // ID of the user who created it
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface BoardData {
  cards: Record<string, Card>;
  columns: Record<string, Column>;
  columnOrder: string[];
  users: User[];
  settings: Settings;
}

export type Theme = 'light' | 'dark';

export const CARD_COLORS = [
  { name: 'Default', value: 'bg-white dark:bg-gray-800' },
  { name: 'Red', value: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
  { name: 'Orange', value: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
  { name: 'Yellow', value: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' },
  { name: 'Green', value: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
  { name: 'Blue', value: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
  { name: 'Purple', value: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' },
  { name: 'Pink', value: 'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800' },
];