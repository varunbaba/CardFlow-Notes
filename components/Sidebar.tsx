import React from 'react';
import { LayoutDashboard, Layers, Plus } from 'lucide-react';
import { Column } from '../types';

interface SidebarProps {
  columns: Column[];
  columnOrder: string[];
  onAddColumn: () => void;
  isOpen: boolean;
  onClose: () => void;
  scrollToColumn: (colId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  columns, 
  columnOrder, 
  onAddColumn, 
  isOpen, 
  onClose,
  scrollToColumn 
}) => {
  // Mobile overlay styles vs Desktop persistent styles handled by parent layout mostly, 
  // but let's make it responsive internal content.

  return (
    <div className={`
      fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0
    `}>
      <div className="flex flex-col h-full">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <LayoutDashboard className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
            CardFlow
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Overview
          </div>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700/50 rounded-lg transition-colors">
            <Layers size={18} />
            <span className="font-medium">All Boards</span>
          </button>

          <div className="mt-8 px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider flex justify-between items-center">
            <span>Lists</span>
            <button onClick={onAddColumn} className="hover:bg-gray-200 dark:hover:bg-gray-700 rounded p-1">
              <Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-1">
            {columnOrder.map((colId) => {
              const col = columns.find(c => c.id === colId);
              if (!col) return null;
              return (
                <button
                  key={colId}
                  onClick={() => scrollToColumn(colId)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30 rounded-lg transition-colors group"
                >
                  <div className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-125 transition-transform" />
                  <span className="truncate">{col.title}</span>
                  <span className="ml-auto text-xs text-gray-400">{col.cardIds.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs text-center text-gray-400">
                &copy; 2024 CardFlow
            </div>
        </div>
      </div>
    </div>
  );
};