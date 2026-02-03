import React, { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { MoreHorizontal, Plus, Trash, Edit2, X, Check } from 'lucide-react';
import { Column as ColumnType, Card as CardType } from '../types';
import { Card } from './Card';
import { Button } from './Button';

interface ColumnProps {
  column: ColumnType;
  cards: CardType[];
  index: number;
  onCardClick: (card: CardType) => void;
  onAddCard: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onRenameColumn: (columnId: string, newTitle: string) => void;
  isSearchActive: boolean;
}

export const Column: React.FC<ColumnProps> = ({ 
  column, 
  cards, 
  index, 
  onCardClick, 
  onAddCard, 
  onDeleteColumn,
  onRenameColumn,
  isSearchActive
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column.title);

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      onRenameColumn(column.id, titleInput);
    } else {
        setTitleInput(column.title);
    }
    setIsEditingTitle(false);
  };

  return (
    <Draggable draggableId={column.id} index={index} isDragDisabled={isSearchActive}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`
            w-80 flex-shrink-0 flex flex-col max-h-full
            bg-gray-100 dark:bg-gray-800/50 rounded-xl
            transition-colors duration-200 border border-gray-200 dark:border-gray-700/50
            mr-4 shadow-sm
            ${snapshot.isDragging ? 'opacity-80 rotate-1 scale-105 shadow-xl z-40' : ''}
          `}
          style={provided.draggableProps.style}
        >
          {/* Column Header */}
          <div 
            {...provided.dragHandleProps} 
            className="p-3 flex items-center justify-between group cursor-grab active:cursor-grabbing"
          >
            {isEditingTitle ? (
              <div className="flex items-center gap-1 w-full">
                <input 
                   autoFocus
                   className="flex-1 px-2 py-1 text-sm rounded border border-indigo-500 bg-white dark:bg-gray-900 outline-none"
                   value={titleInput}
                   onChange={(e) => setTitleInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                   onBlur={handleTitleSubmit}
                />
              </div>
            ) : (
                <div className="flex items-center gap-2 overflow-hidden" onDoubleClick={() => setIsEditingTitle(true)}>
                    <h2 className="font-bold text-gray-700 dark:text-gray-200 text-sm truncate uppercase tracking-wide">
                        {column.title}
                    </h2>
                    <span className="text-xs text-gray-400 font-medium bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                        {cards.length}
                    </span>
                </div>
            )}

            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                <button 
                  onClick={() => setIsEditingTitle(!isEditingTitle)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-500"
                >
                    <Edit2 size={12} />
                </button>
                <button 
                  onClick={() => onDeleteColumn(column.id)}
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-gray-500 hover:text-red-600"
                >
                    <Trash size={12} />
                </button>
            </div>
          </div>

          {/* Cards Area */}
          <Droppable droppableId={column.id} type="card" isDropDisabled={isSearchActive}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`
                  flex-1 p-2 overflow-y-auto custom-scrollbar min-h-[150px]
                  ${snapshot.isDraggingOver ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : ''}
                  transition-colors
                `}
              >
                {cards.map((card, index) => (
                  <Card 
                    key={card.id} 
                    card={card} 
                    index={index} 
                    onClick={onCardClick}
                    isSearchActive={isSearchActive}
                  />
                ))}
                {provided.placeholder}
                
                <button
                  onClick={() => onAddCard(column.id)}
                  className="w-full py-2 mt-1 flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700/50 rounded-lg transition-colors text-sm border-2 border-dashed border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                >
                  <Plus size={16} /> Add Card
                </button>
              </div>
            )}
          </Droppable>
        </div>
      )}
    </Draggable>
  );
};