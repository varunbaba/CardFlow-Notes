import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Card as CardType } from '../types';
import { Calendar, GripVertical } from 'lucide-react';

interface CardProps {
  card: CardType;
  index: number;
  onClick: (card: CardType) => void;
  isSearchActive: boolean;
}

export const Card: React.FC<CardProps> = ({ card, index, onClick, isSearchActive }) => {
  // If search is active, we don't want to use Draggable to avoid index conflicts
  // But for this prototype, let's just render the content.
  // Actually, standard Trello behavior disables DnD during filter, or filters visually but keeps DOM.
  // We will conditionally wrap.
  
  const CardContent = ({ dragHandleProps, draggableProps, innerRef, isDragging }: any) => {
    // Parse color classes or fallback
    const colorClasses = card.color || 'bg-white dark:bg-gray-800';
    
    // Determine border color based on color class or default
    const borderClass = colorClasses.includes('border') 
      ? '' // Border already in class
      : 'border-gray-200 dark:border-gray-700';

    return (
      <div
        ref={innerRef}
        {...draggableProps}
        {...dragHandleProps}
        onClick={() => onClick(card)}
        className={`
          group relative p-3 mb-3 rounded-lg shadow-sm border ${borderClass}
          ${colorClasses}
          hover:shadow-md transition-all duration-200 cursor-pointer select-none
          ${isDragging ? 'shadow-2xl rotate-2 scale-105 z-50 ring-2 ring-indigo-500' : ''}
        `}
        style={draggableProps?.style}
      >
        <div className="flex justify-between items-start mb-2">
           {/* Draggable handle visual cue */}
           <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400">
             <GripVertical size={14} />
           </div>
           
           <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm leading-tight pr-6 break-words">
             {card.title}
           </h3>
        </div>
        
        <p className="text-gray-600 dark:text-gray-400 text-xs line-clamp-3 mb-2 font-light">
          {card.content || <span className="italic opacity-50">No content</span>}
        </p>
        
        {card.dueDate && (
          <div className="flex items-center mt-2 text-[10px] font-medium text-gray-500 dark:text-gray-400 bg-black/5 dark:bg-white/5 w-fit px-1.5 py-0.5 rounded">
             <Calendar size={10} className="mr-1" />
             {new Date(card.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>
    );
  };

  if (isSearchActive) {
    return <CardContent />;
  }

  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <CardContent 
          innerRef={provided.innerRef} 
          draggableProps={provided.draggableProps} 
          dragHandleProps={provided.dragHandleProps}
          isDragging={snapshot.isDragging}
        />
      )}
    </Draggable>
  );
};