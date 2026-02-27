import React, { useState, useEffect, useMemo } from 'react';
import { Moon, Sun, Search, Menu, Plus, Lock, Unlock, ShieldCheck, ShieldAlert, Settings as SettingsIcon, UserCircle } from 'lucide-react';
import { useBoardData } from './hooks/useBoardData';
import { Board } from './components/Board';
import { Sidebar } from './components/Sidebar';
import { CardModal } from './components/CardModal';
import { PinDialog } from './components/PinDialog';
import { SettingsModal } from './components/SettingsModal';
import { Card, User } from './types';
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
    renameColumn,
    updateSettings,
    addUser,
    deleteUser
  } = useBoardData();

  // --- State ---
  const [currentUser, setCurrentUser] = useState<User>(() => {
      return data.users[0] || { id: 'default', name: 'Default', role: 'admin', color: 'bg-gray-500' };
  });

  // Ensure current user is valid in case of data reset
  useEffect(() => {
     if (!data.users.find(u => u.id === currentUser.id)) {
         if (data.users.length > 0) setCurrentUser(data.users[0]);
     }
  }, [data.users, currentUser]);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showWelcome, setShowWelcome] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Security States
  const [revealedPins, setRevealedPins] = useState<Set<string>>(new Set());
  
  const [pinDialogState, setPinDialogState] = useState<{
    isOpen: boolean;
    purpose: 'unlock-global' | 'unlock-card' | 'unlock-list';
    targetId?: string; // cardId or columnId
    error?: string | null;
  }>({ isOpen: false, purpose: 'unlock-global', error: null });

  // --- Compute Locked State Stats ---
  const uniqueLockedPins = useMemo(() => {
    const pins = new Set<string>();
    Object.values(data.cards).forEach((card: Card) => {
      if (card.pin) pins.add(card.pin);
    });
    return pins;
  }, [data.cards]);

  const activeRevealedCount = useMemo(() => {
    let count = 0;
    const distinctRevealed = new Set();
    revealedPins.forEach(val => {
         const pin = val.includes(':') ? val.split(':')[1] : val;
         if (uniqueLockedPins.has(pin)) distinctRevealed.add(pin);
    });
    return distinctRevealed.size;
  }, [revealedPins, uniqueLockedPins]);

  // --- Theme ---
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
    const element = document.getElementById(`column-${colId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    }
  };

  // --- Handlers ---

  const handleCardClick = (card: Card) => {
    const isUnlocked = !card.pin || revealedPins.has(card.pin) || revealedPins.has(`${card.columnId}:${card.pin}`);
    
    if (!isUnlocked) {
      setPinDialogState({
        isOpen: true,
        purpose: 'unlock-card',
        targetId: card.id,
        error: null
      });
    } else {
      setSelectedCard(card);
    }
  };

  const handleListUnlockClick = (colId: string) => {
     setPinDialogState({
         isOpen: true,
         purpose: 'unlock-list',
         targetId: colId,
         error: null
     });
  };

  const handleGlobalUnlockClick = () => {
    setPinDialogState({
      isOpen: true,
      purpose: 'unlock-global',
      error: null
    });
  };

  const handlePinSubmit = (pin: string) => {
    if (!uniqueLockedPins.has(pin)) {
       setPinDialogState(prev => ({ ...prev, error: "No locked cards found with this PIN." }));
       return;
    }

    if (pinDialogState.purpose === 'unlock-card' && pinDialogState.targetId) {
       const card = data.cards[pinDialogState.targetId];
       if (card.pin !== pin) {
         setPinDialogState(prev => ({ ...prev, error: "Incorrect PIN for this card." }));
         return; 
       }
       setRevealedPins(prev => new Set(prev).add(pin));
       setPinDialogState(prev => ({ ...prev, isOpen: false, error: null }));
       setSelectedCard(card);
    } 
    else if (pinDialogState.purpose === 'unlock-list' && pinDialogState.targetId) {
        const scopedKey = `${pinDialogState.targetId}:${pin}`;
        setRevealedPins(prev => new Set(prev).add(scopedKey));
        setPinDialogState(prev => ({ ...prev, isOpen: false, error: null }));
    }
    else {
        setRevealedPins(prev => new Set(prev).add(pin));
        setPinDialogState(prev => ({ ...prev, isOpen: false, error: null }));
    }
  };

  const handleLockAll = () => {
    setRevealedPins(new Set());
  };

  const toggleSidebar = () => {
    if (window.innerWidth >= 768) {
      setIsDesktopSidebarOpen(!isDesktopSidebarOpen);
    } else {
      setIsMobileSidebarOpen(!isMobileSidebarOpen);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-50 dark:bg-gray-900 overflow-hidden text-gray-900 dark:text-gray-100 font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        columns={data.columnOrder.map(id => data.columns[id])}
        columnOrder={data.columnOrder}
        onAddColumn={() => addColumn("New Section")}
        isOpen={isMobileSidebarOpen}
        isDesktopOpen={isDesktopSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        onToggleDesktop={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
        scrollToColumn={scrollToColumn}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl relative overflow-auto custom-scrollbar">
        
        {/* Navbar */}
        <header className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6 bg-white dark:bg-gray-900/80 backdrop-blur-sm z-30">
            <div className="flex items-center gap-4">
                {/* Mobile Menu Button - Hidden on Desktop */}
                <button 
                  onClick={toggleSidebar}
                  className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 md:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  aria-label="Toggle sidebar"
                >
                    <Menu size={20} aria-hidden="true" />
                </button>
                <div className="relative max-w-md hidden sm:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" size={16} aria-hidden="true" />
                    <input 
                      type="text" 
                      placeholder="Search cards..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 w-64 rounded-full bg-gray-100 dark:bg-gray-800 border-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all focus:w-80 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                      aria-label="Search cards"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2">
                
                {/* Security Controls (Global) */}
                {data.settings.enableGlobalUnlock && (
                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mr-2">
                    <Button 
                        size="sm"
                        variant="ghost"
                        icon={<ShieldCheck size={16} />}
                        onClick={handleGlobalUnlockClick}
                        className="text-xs hover:bg-white dark:hover:bg-gray-700 shadow-sm"
                        title="Enter PIN to unlock hidden cards"
                    >
                        Unlock View
                    </Button>
                    
                    {uniqueLockedPins.size > 0 && (
                        <span className="text-[10px] font-mono px-2 text-gray-500 dark:text-gray-400 border-l border-gray-300 dark:border-gray-700">
                            {activeRevealedCount}/{uniqueLockedPins.size}
                        </span>
                    )}

                    {revealedPins.size > 0 && (
                        <button
                        onClick={handleLockAll}
                        className="ml-1 p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors"
                        title="Lock All"
                        >
                        <Lock size={14} />
                        </button>
                    )}
                    </div>
                )}

                <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-1 hidden sm:block" />

                {/* Profile Switcher */}
                <div className="relative group mr-2">
                    <button 
                      className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 p-1.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      aria-label={`Current profile: ${currentUser.name}. Hover to switch.`}
                    >
                        <div className={`w-6 h-6 rounded-full ${currentUser.color} text-white flex items-center justify-center text-[10px] font-bold`} aria-hidden="true">
                            {currentUser.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium hidden sm:block max-w-[100px] truncate">{currentUser.name}</span>
                    </button>
                    {/* Dropdown */}
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2" role="menu">
                        <div className="p-2 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Switch Profile
                        </div>
                        {data.users.map(u => (
                            <button 
                                key={u.id}
                                onClick={() => setCurrentUser(u)}
                                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700 ${currentUser.id === u.id ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/10' : ''}`}
                                role="menuitem"
                            >
                                {u.name}
                                {currentUser.id === u.id && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" aria-hidden="true" />}
                            </button>
                        ))}
                    </div>
                </div>

                <Button 
                    size="sm" 
                    icon={<Plus size={16} aria-hidden="true" />} 
                    onClick={() => addCard(data.columnOrder[0], currentUser.id)}
                    className="hidden sm:flex"
                    aria-label="Create new card"
                >
                    New Card
                </Button>
                
                <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Open settings"
                >
                    <SettingsIcon size={20} aria-hidden="true" />
                </button>

                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                    {theme === 'light' ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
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
              onAddCard={(colId) => addCard(colId, currentUser.id)}
              onCardClick={handleCardClick}
              onUnlockList={handleListUnlockClick}
              searchQuery={searchQuery}
              revealedPins={revealedPins}
            />
            
            {/* Quick Add FAB (Mobile) */}
            <button 
                className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full text-white shadow-lg flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-transform z-30 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
                onClick={() => addCard(data.columnOrder[0], currentUser.id)}
                aria-label="Quick add card"
            >
                <Plus size={24} aria-hidden="true" />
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
          currentUser={currentUser}
        />
      )}

      {/* Pin Dialog */}
      <PinDialog 
        isOpen={pinDialogState.isOpen}
        title={
            pinDialogState.purpose === 'unlock-global' ? "Universal Unlock" : 
            pinDialogState.purpose === 'unlock-list' ? "List Universal Unlock" : "Unlock Card"
        }
        onClose={() => setPinDialogState(prev => ({ ...prev, isOpen: false, error: null }))}
        onSubmit={handlePinSubmit}
        error={pinDialogState.error}
      />

      {/* Settings Modal */}
      <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={data.settings}
          users={data.users}
          onUpdateSettings={updateSettings}
          onAddUser={addUser}
          onDeleteUser={deleteUser}
      />
    </div>
  );
};