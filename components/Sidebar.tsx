import React, { useState } from 'react';
import { LayoutDashboard, Layers, Plus, ChevronDown, ChevronRight, ChevronsLeft, ChevronsRight, ChevronLeft } from 'lucide-react';
import { Column } from '../types';

interface SidebarProps {
  columns: Column[];
  columnOrder: string[];
  onAddColumn: () => void;
  isOpen: boolean; // Mobile open state
  isDesktopOpen: boolean; // Desktop open state
  onClose: () => void;
  onToggleDesktop: () => void;
  scrollToColumn: (colId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  columns, 
  columnOrder, 
  onAddColumn, 
  isOpen, 
  isDesktopOpen,
  onClose,
  onToggleDesktop,
  scrollToColumn 
}) => {
  const [isOverviewOpen, setIsOverviewOpen] = useState(true);

  // Helper to get 2-letter code for collapsed state
  const getInitials = (title: string) => {
    return title.substring(0, 2).toUpperCase();
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-30 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 
      transform transition-all duration-300 ease-in-out flex flex-col
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0
      ${isDesktopOpen ? 'md:w-64' : 'md:w-20'}
    `}>
      <div className={`flex flex-col h-full ${isDesktopOpen ? 'w-64' : 'w-20'} transition-all duration-300 overflow-hidden`}>
        {/* Header */}
        <div className={`p-6 flex items-center ${isDesktopOpen ? 'justify-between' : 'justify-center'}`}>
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg flex-shrink-0" aria-hidden="true">
                <LayoutDashboard className="text-white" size={20} />
            </div>
            <h1 className={`
              text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 whitespace-nowrap
              ${isDesktopOpen ? 'opacity-100' : 'opacity-0 hidden'}
            `}>
                CardFlow
            </h1>
          </div>
          {/* Mobile close button */}
          <button 
            onClick={onClose} 
            className="md:hidden text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Close sidebar"
          >
              <ChevronLeft size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1 custom-scrollbar">
          {/* Overview Header */}
          {isDesktopOpen ? (
            <button 
              onClick={() => setIsOverviewOpen(!isOverviewOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hover:text-gray-800 dark:hover:text-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md"
              aria-expanded={isOverviewOpen}
              aria-controls="sidebar-overview-content"
            >
              <span>Overview</span>
              {isOverviewOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <div className="h-4" aria-hidden="true" /> /* Spacer when collapsed */
          )}
          
          {/* Collapsible Content / Icon Only */}
          {(isOverviewOpen || !isDesktopOpen) && (
            <div 
              id="sidebar-overview-content"
              className="space-y-1 animate-in slide-in-from-top-1 fade-in duration-200 mb-6"
            >
              <button 
                className={`
                  w-full flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 
                  bg-gray-100 dark:bg-gray-700/50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500
                  ${!isDesktopOpen && 'justify-center'}
                `}
                title="All Boards"
                aria-label="All Boards"
              >
                <Layers size={18} aria-hidden="true" />
                {isDesktopOpen && <span className="font-medium whitespace-nowrap">All Boards</span>}
              </button>
            </div>
          )}

          {/* Lists Header */}
          {isDesktopOpen ? (
            <div className="px-3 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider flex justify-between items-center">
              <span>Lists</span>
              <button 
                onClick={onAddColumn} 
                className="hover:bg-gray-200 dark:hover:bg-gray-700 rounded p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Add new list"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
             <div className="h-4" aria-hidden="true" /> /* Spacer when collapsed */
          )}
          
          <div className="space-y-1" role="list">
            {columnOrder.map((colId) => {
              const col = columns.find(c => c.id === colId);
              if (!col) return null;
              return (
                <button
                  key={colId}
                  onClick={() => scrollToColumn(colId)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-300 
                    hover:bg-gray-50 dark:hover:bg-gray-700/30 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-indigo-500
                    ${!isDesktopOpen && 'justify-center'}
                  `}
                  title={col.title}
                  aria-label={`Go to list: ${col.title}`}
                  role="listitem"
                >
                  {isDesktopOpen ? (
                    <>
                      <div className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-125 transition-transform flex-shrink-0" aria-hidden="true" />
                      <span className="truncate">{col.title}</span>
                      <span className="ml-auto text-xs text-gray-600 dark:text-gray-300">{col.cardIds.length}</span>
                    </>
                  ) : (
                    // Collapsed: Alphabet Icon
                    <div className="w-8 h-8 rounded-md bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-[10px] font-bold text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 group-hover:border-indigo-200 transition-colors" aria-hidden="true">
                      {getInitials(col.title)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
            {isDesktopOpen && (
              <div className="text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  &copy; 2025 CardFlow
              </div>
            )}
            <button 
                onClick={onToggleDesktop}
                className={`
                  hidden md:block p-1.5 text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 
                  hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500
                  ${!isDesktopOpen && 'mx-auto'}
                `}
                aria-label={isDesktopOpen ? "Collapse Sidebar" : "Expand Sidebar"}
                title={isDesktopOpen ? "Collapse Sidebar" : "Expand Sidebar"}
            >
                {isDesktopOpen ? <ChevronsLeft size={18} aria-hidden="true" /> : <ChevronsRight size={18} aria-hidden="true" />}
            </button>
        </div>
      </div>
    </div>
  );
};