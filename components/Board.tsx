import React from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { BoardData, Card as CardType } from '../types';
import { Column } from './Column';
import { Plus } from 'lucide-react';

interface BoardProps {
  data: BoardData;
  onDragEnd: (result: any) => void;
  onAddColumn: () => void;
  onDeleteColumn: (id: string) => void;
  onRenameColumn: (id: string, title: string) => void;
  onAddCard: (colId: string) => void;
  onCardClick: (card: CardType) => void;
  searchQuery: string;
}

export const Board: React.FC<BoardProps> = ({ 
  data, 
  onDragEnd, 
  onAddColumn, 
  onDeleteColumn,
  onRenameColumn,
  onAddCard, 
  onCardClick,
  searchQuery
}) => {
  const isSearchActive = searchQuery.length > 0;

  // Filter cards logic
  const getFilteredCards = (cardIds: string[]) => {
    return cardIds
      .map(id => data.cards[id])
      .filter(card => {
         if (!isSearchActive) return true;
         const q = searchQuery.toLowerCase();
         return card.title.toLowerCase().includes(q) || card.content.toLowerCase().includes(q);
      });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="all-columns" direction="horizontal" type="column">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex-1 overflow-x-auto overflow-y-hidden bg-gray-50/50 dark:bg-gray-900/50"
          >
            <div className="h-full flex px-6 py-6 items-start space-x-4 min-w-fit">
              {data.columnOrder.map((colId, index) => {
                const column = data.columns[colId];
                const cards = getFilteredCards(column.cardIds);

                // If search is active and column has no matches, maybe hide it? 
                // For now, let's keep columns visible so context remains.
                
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
                    isSearchActive={isSearchActive}
                  />
                );
              })}
              {provided.placeholder}
              
              <button
                onClick={onAddColumn}
                className="flex-shrink-0 w-80 h-[100px] border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-indigo-500 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all gap-2"
              >
                <Plus size={24} />
                <span className="font-medium">Add Section</span>
              </button>
            </div>
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};