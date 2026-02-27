import { BoardData, User } from './types';

const INITIAL_USERS: User[] = [
  { id: 'user-admin', name: 'Admin User', role: 'admin', color: 'bg-indigo-500' },
  { id: 'user-guest', name: 'Guest User', role: 'user', color: 'bg-emerald-500' },
];

export const INITIAL_DATA: BoardData = {
  users: INITIAL_USERS,
  settings: {
    enableGlobalUnlock: true,
    enableListUnlock: true,
  },
  cards: {
    'card-1': {
      id: 'card-1',
      title: 'Welcome to CardFlow! 👋',
      content: 'This is a card. You can drag me around! Click to edit me.',
      columnId: 'col-1',
      color: 'bg-white dark:bg-gray-800',
      createdAt: Date.now(),
      ownerId: 'user-admin'
    },
    'card-2': {
      id: 'card-2',
      title: 'Try Dark Mode 🌙',
      content: 'Toggle the theme in the top right corner to save your eyes.',
      columnId: 'col-1',
      color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
      createdAt: Date.now() - 100000,
      ownerId: 'user-admin'
    },
    'card-3': {
      id: 'card-3',
      title: 'Project Ideas 💡',
      content: '- Build a rocket\n- Learn guitar\n- Cook lasagna',
      columnId: 'col-3',
      color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
      createdAt: Date.now() - 200000,
      ownerId: 'user-guest'
    },
    'card-4': {
      id: 'card-4',
      title: 'Urgent Task',
      content: 'Finish the report by Friday.',
      columnId: 'col-2',
      color: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
      createdAt: Date.now(),
      dueDate: Date.now() + 86400000 * 2,
      ownerId: 'user-admin'
    },
  },
  columns: {
    'col-1': {
      id: 'col-1',
      title: 'Inbox',
      cardIds: ['card-1', 'card-2'],
    },
    'col-2': {
      id: 'col-2',
      title: 'Today',
      cardIds: ['card-4'],
    },
    'col-3': {
      id: 'col-3',
      title: 'Ideas',
      cardIds: ['card-3'],
    },
    'col-4': {
      id: 'col-4',
      title: 'Done',
      cardIds: [],
    },
  },
  columnOrder: ['col-1', 'col-2', 'col-3', 'col-4'],
};