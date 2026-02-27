import React, { useState } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Trash, Edit2, Lock, Unlock, GripVertical } from 'lucide-react';
import { Column as ColumnType, Card as CardType } from '../types';
import { Card, CardContent } from './Card';
import { Virtuoso } from 'react-virtuoso';

interface ColumnProps {
  column: ColumnType;
  cards: CardType[];
  index: number;
  onCardClick: (card: CardType) => void;
  onAddCard: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onRenameColumn: (columnId: string, newTitle: string) => void;
  onUnlockList: (columnId: string) => void;
  isSearchActive: boolean;
  revealedPins: Set<string>;
  enableListUnlock: boolean;
}

export const ColumnContent: React.FC<ColumnProps & { style?: React.CSSProperties, dragHandleProps?: any, isDragging?: boolean, setNodeRef?: any, isOverlay?: boolean }> = React.memo(({ 
  column, cards, index, onCardClick, onAddCard, onDeleteColumn, onRenameColumn, onUnlockList, isSearchActive, revealedPins, enableListUnlock,
  style, dragHandleProps, isDragging, setNodeRef, isOverlay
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

  const hasLockedCards = cards.some(c => c.pin && !revealedPins.has(c.pin) && !revealedPins.has(`${c.columnId}:${c.pin}`));
  const hasUnlockedCardsViaScope = cards.some(c => c.pin && revealedPins.has(`${c.columnId}:${c.pin}`));

  return (
        <div
          ref={setNodeRef}
          style={style}
          id={`column-${column.id}`}
          className={`
            w-72 flex flex-col
            bg-white/80 dark:bg-gray-800/90 backdrop-blur-xl rounded-[2rem]
            transition-all duration-300 border border-gray-200 dark:border-gray-700/50
            shadow-xl h-fit
            ${isDragging ? 'opacity-20 scale-95 z-0' : 'z-10'}
            ${isOverlay ? 'shadow-2xl rotate-2 scale-105 cursor-grabbing z-50 bg-white dark:bg-gray-800 border-indigo-500 ring-4 ring-indigo-500/20' : ''}
          `}
        >
          {/* Column Header */}
          <div 
            {...dragHandleProps}
            className="p-6 flex items-center justify-between group cursor-grab active:cursor-grabbing"
          >
            <div className="flex items-center gap-3 overflow-hidden">
                <GripVertical size={18} className="text-gray-300 dark:text-gray-600 flex-shrink-0" aria-hidden="true" />
                {isEditingTitle ? (
                    <input 
                        autoFocus
                        className="flex-1 px-3 py-1.5 text-sm font-black rounded-xl border-2 border-indigo-500 bg-white dark:bg-gray-900 outline-none w-full focus:ring-2 focus:ring-indigo-500/50"
                        value={titleInput}
                        onChange={(e) => setTitleInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                        onBlur={handleTitleSubmit}
                        onPointerDown={e => e.stopPropagation()}
                        aria-label="Edit list title"
                    />
                ) : (
                    <div 
                        className="flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md px-1" 
                        onDoubleClick={() => setIsEditingTitle(true)}
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(true)}
                        role="button"
                        aria-label={`List title: ${column.title}. Double click or press enter to edit.`}
                    >
                        <h2 className="font-black text-gray-900 dark:text-gray-100 text-sm truncate uppercase tracking-tight">
                            {column.title}
                        </h2>
                        <span className="text-[10px] text-gray-600 dark:text-gray-300 font-black bg-gray-100 dark:bg-gray-700/80 px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-600">
                            {cards.length}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-1">
                {enableListUnlock && (hasLockedCards || hasUnlockedCardsViaScope) && (
                    <button 
                        onClick={() => onUnlockList(column.id)}
                        onPointerDown={(e) => e.stopPropagation()} 
                        className={`p-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${hasUnlockedCardsViaScope ? 'text-green-600 bg-green-50 dark:bg-green-900/20' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}`}
                        title="Unlock List"
                        aria-label={hasUnlockedCardsViaScope ? "List unlocked" : "Unlock list with PIN"}
                    >
                        {hasUnlockedCardsViaScope ? <Unlock size={14} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
                    </button>
                )}

                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setIsEditingTitle(true)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      aria-label="Rename list"
                    >
                        <Edit2 size={14} aria-hidden="true" />
                    </button>
                    <button 
                      onClick={() => onDeleteColumn(column.id)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl text-gray-600 dark:text-gray-300 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                      aria-label="Delete list"
                    >
                        <Trash size={14} aria-hidden="true" />
                    </button>
                </div>
            </div>
          </div>

          {/* Cards Area */}
          <div className="flex-1 p-5 pt-0 min-h-[80px] max-h-[50vh] flex flex-col">
            {!isOverlay && (
                <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
                    <Virtuoso
                        style={{ height: '220px', minHeight: '80px' }}
                        className="custom-scrollbar"
                        data={cards}
                        increaseViewportBy={200}
                        itemContent={(index, card) => (
                            <div className="pb-4">
                                <Card 
                                    key={card.id} 
                                    card={card} 
                                    index={index} 
                                    onClick={onCardClick}
                                    isSearchActive={isSearchActive}
                                    revealedPins={revealedPins}
                                />
                            </div>
                        )}
                    />
                </SortableContext>
            )}
            {isOverlay && (
                <div className="space-y-4 overflow-y-auto custom-scrollbar">
                    {cards.map((card, index) => (
                        <CardContent key={card.id} card={card} index={index} onClick={() => {}} isSearchActive={false} revealedPins={revealedPins} />
                    ))}
                </div>
            )}
            
            <button
                onClick={() => onAddCard(column.id)}
                className="w-full mt-4 py-4 flex items-center justify-center gap-3 text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 rounded-2xl transition-all text-xs font-black border-2 border-dashed border-gray-300 dark:border-gray-600 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Add card to this list"
            >
                <Plus size={18} aria-hidden="true" /> Add Card
            </button>
          </div>
        </div>
  );
});

export const Column: React.FC<ColumnProps> = React.memo((props) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: props.column.id,
        data: {
            type: 'column',
            column: props.column,
            index: props.index
        },
        disabled: props.isSearchActive
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <ColumnContent 
            {...props} 
            setNodeRef={setNodeRef} 
            style={style} 
            dragHandleProps={{...listeners, ...attributes}} 
            isDragging={isDragging}
        />
    );
});
