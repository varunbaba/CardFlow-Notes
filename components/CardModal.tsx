import React, { useState, useEffect } from 'react';
import { X, Calendar, Trash2, Check, Clock, Lock, Unlock, ShieldAlert } from 'lucide-react';
import { Card, CARD_COLORS, User } from '../types';
import { Button } from './Button';

interface CardModalProps {
  card: Card;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Card>) => void;
  onDelete: (id: string) => void;
  currentUser: User;
}

export const CardModal: React.FC<CardModalProps> = ({ card, isOpen, onClose, onSave, onDelete, currentUser }) => {
  const [title, setTitle] = useState(card.title);
  const [content, setContent] = useState(card.content);
  const [selectedColor, setSelectedColor] = useState(card.color);
  const [dueDate, setDueDate] = useState(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');
  const [pin, setPin] = useState(card.pin || '');
  const [isSettingPin, setIsSettingPin] = useState(false);

  // Permission Check
  const canEdit = currentUser.role === 'admin' || currentUser.id === card.ownerId;
  // If card has no owner (legacy), assume everyone can edit or just admin. Let's allow everyone for smoother transition.
  // Better: allow if card.ownerId is missing OR match.
  const isOwnerOrAdmin = !card.ownerId || currentUser.role === 'admin' || currentUser.id === card.ownerId;

  useEffect(() => {
    setTitle(card.title);
    setContent(card.content);
    setSelectedColor(card.color);
    setDueDate(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');
    setPin(card.pin || '');
    setIsSettingPin(false);
  }, [card, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!isOwnerOrAdmin) return;
    onSave(card.id, {
      title,
      content,
      color: selectedColor,
      dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
      pin: pin || undefined
    });
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
    >
      <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex-1 mr-4">
             {isOwnerOrAdmin ? (
                <input
                    id="card-modal-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-xl font-bold bg-transparent border-none focus:ring-0 w-full text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="Card Title"
                    aria-label="Card Title"
                />
             ) : (
                <h2 id="card-modal-title" className="text-xl font-bold text-gray-900 dark:text-white px-0 py-2">{title}</h2>
             )}
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Close modal"
          >
            <X size={20} className="text-gray-500" aria-hidden="true" />
          </button>
        </div>

        {/* Read-only warning */}
        {!isOwnerOrAdmin && (
            <div className="bg-orange-50 dark:bg-orange-900/20 px-4 py-2 flex items-center gap-2 text-orange-700 dark:text-orange-300 text-sm">
                <ShieldAlert size={14} />
                <span>Read Only: You do not have permission to edit this card.</span>
            </div>
        )}

        {/* Body */}
        <div className={`p-6 overflow-y-auto flex-1 space-y-6 ${!isOwnerOrAdmin ? 'opacity-80 pointer-events-none' : ''}`}>
          <div className="space-y-2">
            <label htmlFor="card-description" className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">Description</label>
            <textarea
              id="card-description"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={!isOwnerOrAdmin}
              className="w-full min-h-[200px] p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-800 dark:text-gray-200 leading-relaxed disabled:opacity-70"
              placeholder="Add more details..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">Color</label>
                <div className="flex flex-wrap gap-2">
                  {CARD_COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => isOwnerOrAdmin && setSelectedColor(c.value)}
                      disabled={!isOwnerOrAdmin}
                      className={`w-8 h-8 rounded-full border-2 ${c.value.split(' ')[0]} ${
                        selectedColor === c.value 
                          ? 'border-indigo-600 dark:border-indigo-400 ring-2 ring-indigo-200 dark:ring-indigo-900' 
                          : 'border-transparent hover:scale-110'
                      } transition-all disabled:hover:scale-100 disabled:cursor-not-allowed`}
                      title={c.name}
                    />
                  ))}
                </div>
             </div>

             <div className="space-y-2">
                <label htmlFor="card-due-date" className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 flex items-center gap-2">
                  <Calendar size={14} aria-hidden="true" /> Due Date
                </label>
                <input
                  id="card-due-date"
                  type="date"
                  value={dueDate}
                  disabled={!isOwnerOrAdmin}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-500 disabled:opacity-70"
                />
             </div>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700">
             <div className="flex items-center justify-between mb-2">
                 <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 flex items-center gap-2">
                   <Lock size={14} /> Security
                 </label>
                 <button 
                    disabled={!isOwnerOrAdmin}
                    onClick={() => {
                        if (pin) {
                            setPin(''); // Remove pin
                        } else {
                            setIsSettingPin(!isSettingPin); // Toggle input
                        }
                    }}
                    className={`text-xs font-medium px-2 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${pin ? 'text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-900/20' : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/20'}`}
                 >
                    {pin ? 'Remove Lock' : (isSettingPin ? 'Cancel' : 'Set PIN Code')}
                 </button>
             </div>
             
             {isSettingPin && !pin && (
                <div className="animate-in fade-in slide-in-from-top-2">
                    <input 
                        type="text" 
                        maxLength={4}
                        placeholder="Enter 4-digit PIN"
                        className="w-full p-2 text-center tracking-widest font-bold rounded border border-indigo-300 dark:border-indigo-700 focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-gray-800"
                        onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, '');
                            if (val.length === 4) {
                                setPin(val);
                                setIsSettingPin(false);
                            }
                        }}
                        autoFocus
                    />
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-2 text-center">Type 4 digits to automaticall set.</p>
                </div>
             )}

             {pin && (
                 <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10 p-2 rounded border border-green-100 dark:border-green-900/20">
                     <Check size={16} />
                     Card is secured with PIN.
                 </div>
             )}
          </div>
          
          <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
             <Clock size={12} /> Created at {new Date(card.createdAt).toLocaleString()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div className="flex-1">
              {/* Only show delete if authorized */}
              {isOwnerOrAdmin && (
                  <Button variant="danger" size="sm" icon={<Trash2 size={16}/>} onClick={() => { onDelete(card.id); onClose(); }}>
                    Delete
                  </Button>
              )}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose}>
                {isOwnerOrAdmin ? 'Cancel' : 'Close'}
            </Button>
            {isOwnerOrAdmin && (
                <Button variant="primary" icon={<Check size={16}/>} onClick={handleSave}>Save Changes</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};