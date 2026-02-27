import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card as CardType } from '../types';
import { Calendar, GripVertical, Lock } from 'lucide-react';

interface CardProps {
  card: CardType;
  index: number;
  onClick: (card: CardType) => void;
  isSearchActive: boolean;
  revealedPins: Set<string>;
}

export const CardContent: React.FC<CardProps & { style?: React.CSSProperties, dragHandleProps?: any, isDragging?: boolean, isOverlay?: boolean }> = React.memo(({ 
    card, onClick, isSearchActive, revealedPins, style, dragHandleProps, isDragging, isOverlay 
}) => {
    // Lock Logic
    const isUnlocked = !card.pin || revealedPins.has(card.pin) || revealedPins.has(`${card.columnId}:${card.pin}`);
    const isLocked = !isUnlocked;

    // Parse color classes or fallback
    const colorClasses = card.color || 'bg-white dark:bg-gray-800';
    
    // Determine border color
    const borderClass = colorClasses.includes('border') 
      ? '' 
      : 'border-gray-200 dark:border-gray-700';

    return (
      <div
        onClick={() => onClick(card)}
        onKeyDown={(e) => e.key === 'Enter' && onClick(card)}
        tabIndex={0}
        role="button"
        aria-label={`${isLocked ? 'Locked card' : `Card: ${card.title}`}. Click to view details.`}
        className={`
          group relative p-3 mb-3 rounded-lg shadow-sm border ${borderClass}
          ${colorClasses}
          ${!isOverlay ? 'hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500' : 'shadow-2xl ring-2 ring-indigo-500'}
          cursor-pointer select-none
          ${isDragging ? 'opacity-30' : ''}
          ${isLocked ? 'opacity-90' : ''}
        `}
        style={style}
        {...dragHandleProps}
      >
        <div className="flex justify-between items-start mb-2">
           {/* Draggable handle visual cue */}
           {!isSearchActive && (
               <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-gray-500" aria-hidden="true">
                 <GripVertical size={14} />
               </div>
           )}
           
           <h3 className={`font-semibold text-gray-800 dark:text-gray-100 text-sm leading-tight pr-6 break-words ${isLocked ? 'blur-[2px] select-none' : ''}`}>
             {isLocked ? 'Locked Card' : card.title}
           </h3>
        </div>
        
        {isLocked ? (
            <div className="flex flex-col items-center justify-center py-6 text-gray-500 dark:text-gray-400">
                <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full mb-2">
                    <Lock size={20} />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">Secured</span>
            </div>
        ) : (
            <>
                <p className="text-gray-700 dark:text-gray-300 text-xs line-clamp-3 mb-2 font-light">
                  {card.content || <span className="italic opacity-50">No content</span>}
                </p>
                
                {card.dueDate && (
                  <div className="flex items-center mt-2 text-[10px] font-medium text-gray-600 dark:text-gray-300 bg-black/5 dark:bg-white/5 w-fit px-1.5 py-0.5 rounded">
                     <Calendar size={10} className="mr-1" />
                     {new Date(card.dueDate).toLocaleDateString()}
                  </div>
                )}
            </>
        )}
      </div>
    );
});

export const Card: React.FC<CardProps> = React.memo((props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: props.card.id,
    data: {
      type: 'card',
      card: props.card,
      index: props.index,
      columnId: props.card.columnId
    },
    disabled: props.isSearchActive
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (props.isSearchActive) {
      return <CardContent {...props} />;
  }

  return (
      <div ref={setNodeRef} style={style} {...attributes}>
         <CardContent {...props} dragHandleProps={listeners} isDragging={isDragging} />
      </div>
  );
});
