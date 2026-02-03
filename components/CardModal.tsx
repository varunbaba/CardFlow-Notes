import React, { useState, useEffect } from 'react';
import { X, Calendar, Trash2, Check, Clock } from 'lucide-react';
import { Card, CARD_COLORS } from '../types';
import { Button } from './Button';

interface CardModalProps {
  card: Card;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Card>) => void;
  onDelete: (id: string) => void;
}

export const CardModal: React.FC<CardModalProps> = ({ card, isOpen, onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(card.title);
  const [content, setContent] = useState(card.content);
  const [selectedColor, setSelectedColor] = useState(card.color);
  const [dueDate, setDueDate] = useState(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');

  useEffect(() => {
    setTitle(card.title);
    setContent(card.content);
    setSelectedColor(card.color);
    setDueDate(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');
  }, [card, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(card.id, {
      title,
      content,
      color: selectedColor,
      dueDate: dueDate ? new Date(dueDate).getTime() : undefined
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
    >
      <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xl font-bold bg-transparent border-none focus:ring-0 w-full text-gray-900 dark:text-white placeholder-gray-400"
            placeholder="Card Title"
          />
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Description</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full min-h-[200px] p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-800 dark:text-gray-200 leading-relaxed"
              placeholder="Add more details..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Color</label>
                <div className="flex flex-wrap gap-2">
                  {CARD_COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.value)}
                      className={`w-8 h-8 rounded-full border-2 ${c.value.split(' ')[0]} ${
                        selectedColor === c.value 
                          ? 'border-indigo-600 dark:border-indigo-400 ring-2 ring-indigo-200 dark:ring-indigo-900' 
                          : 'border-transparent hover:scale-110'
                      } transition-all`}
                      title={c.name}
                    />
                  ))}
                </div>
             </div>

             <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                  <Calendar size={14} /> Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-500"
                />
             </div>
          </div>
          
          <div className="text-xs text-gray-400 flex items-center gap-2">
             <Clock size={12} /> Created at {new Date(card.createdAt).toLocaleString()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <Button variant="danger" size="sm" icon={<Trash2 size={16}/>} onClick={() => { onDelete(card.id); onClose(); }}>
            Delete
          </Button>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" icon={<Check size={16}/>} onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
};