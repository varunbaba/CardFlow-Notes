import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
    DndContext, 
    DragOverlay, 
    closestCorners, 
    KeyboardSensor, 
    PointerSensor, 
    useSensor, 
    useSensors,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
    defaultDropAnimationSideEffects,
    MeasuringStrategy
} from '@dnd-kit/core';
import { 
    SortableContext, 
    rectSortingStrategy 
} from '@dnd-kit/sortable';
import { BoardData, Card as CardType, Column as ColumnType } from '../types';
import { Column, ColumnContent } from './Column';
import { CardContent } from './Card';
import { Plus, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface BoardProps {
  data: BoardData;
  onDragEnd: (result: any) => void;
  onAddColumn: () => void;
  onDeleteColumn: (id: string) => void;
  onRenameColumn: (id: string, title: string) => void;
  onAddCard: (colId: string) => void;
  onCardClick: (card: CardType) => void;
  onUnlockList: (colId: string) => void;
  searchQuery: string;
  revealedPins: Set<string>;
}

export const Board: React.FC<BoardProps> = ({ 
  data, 
  onDragEnd: onMoveCard,
  onAddColumn, 
  onDeleteColumn,
  onRenameColumn,
  onAddCard, 
  onCardClick,
  onUnlockList,
  searchQuery,
  revealedPins
}) => {
  const isSearchActive = searchQuery.length > 0;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Navigation State
  const [scrollState, setScrollState] = useState({
    canUp: false,
    canDown: false,
    canLeft: false,
    canRight: false
  });

  const checkScroll = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollLeft, scrollHeight, scrollWidth, clientHeight, clientWidth } = scrollContainerRef.current;
      // Using a small threshold (5px) for more reliable detection
      setScrollState({
        canUp: scrollTop > 5,
        canDown: scrollTop + clientHeight < scrollHeight - 5,
        canLeft: scrollLeft > 5,
        canRight: scrollLeft + clientWidth < scrollWidth - 5
      });
    }
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => checkScroll());
    observer.observe(el);
    const content = el.firstElementChild;
    if (content) observer.observe(content);

    el.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();

    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', checkScroll);
    };
  }, [checkScroll, data]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
        activationConstraint: { distance: 3 }
    }),
    useSensor(KeyboardSensor)
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<any>(null);

  const getFilteredCards = (cardIds: string[]) => {
    return cardIds
      .map(id => data.cards[id])
      .filter(card => {
         if (!card) return false;
         if (!isSearchActive) return true;
         const q = searchQuery.toLowerCase();
         const isUnlocked = !card.pin || revealedPins.has(card.pin) || revealedPins.has(`${card.columnId}:${card.pin}`);
         if (!isUnlocked) return false;
         return card.title.toLowerCase().includes(q) || card.content.toLowerCase().includes(q);
      });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    setActiveItem(event.active.data.current);
  };

  const handleDragOver = (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeType = active.data.current?.type;
      const overType = over.data.current?.type;

      if (!activeType || !overType) return;

      if (activeType === 'card') {
          const activeCardId = active.id as string;
          const activeColumnId = active.data.current?.columnId;
          
          let overColumnId;
          if (overType === 'card') {
              overColumnId = over.data.current?.columnId;
          } else if (overType === 'column') {
              overColumnId = over.id as string;
          }

          // Cross-column movement logic
          if (activeColumnId && overColumnId && activeColumnId !== overColumnId) {
             const sourceIndex = data.columns[activeColumnId].cardIds.indexOf(activeCardId);
             const destIndex = overType === 'column' 
                ? data.columns[overColumnId].cardIds.length 
                : data.columns[overColumnId].cardIds.indexOf(over.id as string);

             onMoveCard({
                 source: { droppableId: activeColumnId, index: sourceIndex },
                 destination: { droppableId: overColumnId, index: destIndex >= 0 ? destIndex : 0 },
                 draggableId: activeCardId,
                 type: 'card'
             });
             
             if (active.data.current) {
                active.data.current.columnId = overColumnId;
             }
          }
      }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveItem(null);

    if (!over) return;

    const activeType = active.data.current?.type;
    
    if (activeType === 'column') {
        if (active.id !== over.id) {
            const oldIndex = data.columnOrder.indexOf(active.id as string);
            const newIndex = data.columnOrder.indexOf(over.id as string);
            
            onMoveCard({
                source: { droppableId: 'all-columns', index: oldIndex },
                destination: { droppableId: 'all-columns', index: newIndex },
                draggableId: active.id,
                type: 'column'
            });
        }
    }

    if (activeType === 'card') {
        const activeColumnId = active.data.current?.columnId;
        let overColumnId;
        if (over.data.current?.type === 'card') {
            overColumnId = over.data.current?.columnId;
        } else if (over.data.current?.type === 'column') {
            overColumnId = over.id;
        }

        if (activeColumnId === overColumnId) {
             const oldIndex = data.columns[activeColumnId].cardIds.indexOf(active.id as string);
             const newIndex = data.columns[activeColumnId].cardIds.indexOf(over.id as string);
             
             if (oldIndex !== newIndex && newIndex !== -1) {
                 onMoveCard({
                     source: { droppableId: activeColumnId, index: oldIndex },
                     destination: { droppableId: activeColumnId, index: newIndex },
                     draggableId: active.id,
                     type: 'card'
                 });
             }
        }
    }
  };

  const scroll = (direction: 'left' | 'right' | 'up' | 'down') => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef;
      const amount = 350;
      if (direction === 'left') current.scrollBy({ left: -amount, behavior: 'smooth' });
      if (direction === 'right') current.scrollBy({ left: amount, behavior: 'smooth' });
      if (direction === 'up') current.scrollBy({ top: -amount, behavior: 'smooth' });
      if (direction === 'down') current.scrollBy({ top: amount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full bg-gray-50/50 dark:bg-gray-900/50 group/board flex flex-col">
      
      {/* Main Container */}
      <div ref={scrollContainerRef} className="relative select-none">
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCorners} 
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            measuring={{
              droppable: {
                strategy: MeasuringStrategy.WhileDragging,
              },
            }}
        >
          {/* Grid Layout: Uses flex-wrap for horizontal and vertical stacking with a large minimum width to ensure scrollbars */}
          <div className="flex flex-wrap items-start gap-8 p-8 md:p-12 lg:p-16 min-w-[2000px] min-h-[1500px]">
            <SortableContext items={data.columnOrder} strategy={rectSortingStrategy}>
                {data.columnOrder.map((colId, index) => {
                  const column = data.columns[colId];
                  const cards = getFilteredCards(column.cardIds);
                  
                  return (
                    <Column
                      key={column.id}
                      column={column}
                      cards={cards}
                      index={index}
                      onCardClick={onCardClick}
                      onAddCard={onAddCard}
                      onDeleteColumn={onDeleteColumn}
                      onRenameColumn={onRenameColumn}
                      onUnlockList={onUnlockList}
                      isSearchActive={isSearchActive}
                      revealedPins={revealedPins}
                      enableListUnlock={data.settings.enableListUnlock}
                    />
                  );
                })}
            </SortableContext>

            {/* Ghost Add Column */}
            <button
                onClick={onAddColumn}
                className="w-72 h-48 border-2 border-dashed border-gray-400 dark:border-gray-600 rounded-3xl flex flex-col items-center justify-center text-gray-600 dark:text-gray-300 hover:text-indigo-500 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all gap-4 group/add shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Add new section"
            >
                <div className="p-4 rounded-full bg-gray-100 dark:bg-gray-800 group-hover/add:bg-indigo-100 dark:group-hover/add:bg-indigo-900/30 transition-all" aria-hidden="true">
                    <Plus size={32} />
                </div>
                <span className="font-bold text-lg">Add Section</span>
            </button>
          </div>

          <DragOverlay dropAnimation={{ sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.3' } } }) }}>
              {activeId ? (
                  activeItem?.type === 'column' ? (
                      <ColumnContent 
                        column={activeItem.column} 
                        cards={getFilteredCards(activeItem.column.cardIds)}
                        index={0}
                        onCardClick={()=>{}} onAddCard={()=>{}} onDeleteColumn={()=>{}} onRenameColumn={()=>{}} onUnlockList={()=>{}}
                        isSearchActive={false} revealedPins={revealedPins} enableListUnlock={false}
                        isOverlay
                      />
                  ) : activeItem?.type === 'card' ? (
                      <CardContent 
                        card={activeItem.card} 
                        index={0} 
                        onClick={()=>{}} 
                        isSearchActive={false} 
                        revealedPins={revealedPins} 
                        isOverlay 
                      />
                  ) : null
              ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};