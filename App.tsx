import React, { useState, useEffect } from 'react';
import { Moon, Sun, Search, Menu, Plus } from 'lucide-react';
import { useBoardData } from './hooks/useBoardData';
import { Board } from './components/Board';
import { Sidebar } from './components/Sidebar';
import { CardModal } from './components/CardModal';
import { Card } from './types';
import { Button } from './components/Button';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });

  const {
    data,
    moveCard,
    addCard,
    updateCard,
    deleteCard,
    addColumn,
    deleteColumn,
    renameColumn
  } = useBoardData();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showWelcome, setShowWelcome] = useState(true);

  // Theme Toggle Effect
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Hide welcome msg after interaction
  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const scrollToColumn = (colId: string) => {
    // Simple logic to scroll into view not strictly necessary for MVP but nice to have hook
    // Not implemented fully in this prototype for DOM ref complexity, 
    // but the Sidebar button actions are wired.
    console.log("Scrolling to", colId);
  };

  return (
    <div className="flex h-screen w-screen bg-gray-50 dark:bg-gray-900 overflow-hidden text-gray-900 dark:text-gray-100 font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        columns={data.columnOrder.map(id => data.columns[id])}
        columnOrder={data.columnOrder}
        onAddColumn={() => addColumn("New Section")}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        scrollToColumn={scrollToColumn}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl relative">
        
        {/* Navbar */}
        <header className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6 bg-white dark:bg-gray-900/80 backdrop-blur-sm z-10">
            <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
                >
                    <Menu size={20} />
                </button>
                <div className="relative max-w-md hidden sm:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search cards..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 w-64 rounded-full bg-gray-100 dark:bg-gray-800 border-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all focus:w-80"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Button 
                    size="sm" 
                    icon={<Plus size={16} />} 
                    onClick={() => addCard(data.columnOrder[0])}
                    className="hidden sm:flex"
                >
                    New Card
                </Button>
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
            </div>
        </header>

        {/* Board Area */}
        <div className="flex-1 relative">
            <Board 
              data={data}
              onDragEnd={moveCard}
              onAddColumn={() => addColumn("New Group")}
              onDeleteColumn={deleteColumn}
              onRenameColumn={renameColumn}
              onAddCard={addCard}
              onCardClick={setSelectedCard}
              searchQuery={searchQuery}
            />
            
            {/* Quick Add FAB (Mobile) */}
            <button 
                className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full text-white shadow-lg flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-transform z-30"
                onClick={() => addCard(data.columnOrder[0])}
            >
                <Plus size={24} />
            </button>
        </div>

        {/* Welcome Tooltip */}
        {showWelcome && (
           <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-bounce cursor-pointer" onClick={() => setShowWelcome(false)}>
               👋 Drag cards to organize, click to edit!
           </div>
        )}
      </div>

      {/* Edit Modal */}
      {selectedCard && (
        <CardModal 
          card={selectedCard}
          isOpen={!!selectedCard}
          onClose={() => setSelectedCard(null)}
          onSave={updateCard}
          onDelete={deleteCard}
        />
      )}
    </div>
  );
};