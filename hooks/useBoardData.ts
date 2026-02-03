import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { BoardData, Card, Column } from '../types';
import { INITIAL_DATA } from '../constants';

export const useBoardData = () => {
  const [data, setData] = useState<BoardData>(() => {
    const saved = localStorage.getItem('cardflow-data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  useEffect(() => {
    localStorage.setItem('cardflow-data', JSON.stringify(data));
  }, [data]);

  const addColumn = useCallback((title: string) => {
    const newId = `col-${uuidv4()}`;
    const newColumn: Column = { id: newId, title, cardIds: [] };
    setData((prev) => ({
      ...prev,
      columns: { ...prev.columns, [newId]: newColumn },
      columnOrder: [...prev.columnOrder, newId],
    }));
  }, []);

  const deleteColumn = useCallback((columnId: string) => {
    setData((prev) => {
      const newColumns = { ...prev.columns };
      delete newColumns[columnId];
      const newColumnOrder = prev.columnOrder.filter((id) => id !== columnId);
      
      // Also delete cards in that column to clean up
      const cardsToDelete = prev.columns[columnId].cardIds;
      const newCards = { ...prev.cards };
      cardsToDelete.forEach((cid) => delete newCards[cid]);

      return {
        ...prev,
        columns: newColumns,
        columnOrder: newColumnOrder,
        cards: newCards,
      };
    });
  }, []);

  const renameColumn = useCallback((columnId: string, title: string) => {
    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: { ...prev.columns[columnId], title },
      },
    }));
  }, []);

  const addCard = useCallback((columnId: string, card?: Partial<Card>) => {
    const newId = `card-${uuidv4()}`;
    const newCard: Card = {
      id: newId,
      title: 'New Card',
      content: '',
      columnId,
      color: 'bg-white dark:bg-gray-800',
      createdAt: Date.now(),
      ...card,
    };

    setData((prev) => ({
      ...prev,
      cards: { ...prev.cards, [newId]: newCard },
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          cardIds: [...prev.columns[columnId].cardIds, newId],
        },
      },
    }));
  }, []);

  const updateCard = useCallback((cardId: string, updates: Partial<Card>) => {
    setData((prev) => ({
      ...prev,
      cards: {
        ...prev.cards,
        [cardId]: { ...prev.cards[cardId], ...updates },
      },
    }));
  }, []);

  const deleteCard = useCallback((cardId: string) => {
    setData((prev) => {
      const card = prev.cards[cardId];
      if (!card) return prev;
      const column = prev.columns[card.columnId];
      const newCardIds = column.cardIds.filter((id) => id !== cardId);
      
      const newCards = { ...prev.cards };
      delete newCards[cardId];

      return {
        ...prev,
        cards: newCards,
        columns: {
          ...prev.columns,
          [card.columnId]: { ...column, cardIds: newCardIds },
        },
      };
    });
  }, []);

  const moveCard = useCallback((result: any) => {
    const { destination, source, draggableId, type } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Moving Columns
    if (type === 'column') {
      const newColumnOrder = Array.from(data.columnOrder);
      newColumnOrder.splice(source.index, 1);
      newColumnOrder.splice(destination.index, 0, draggableId);

      setData((prev) => ({
        ...prev,
        columnOrder: newColumnOrder,
      }));
      return;
    }

    // Moving Cards
    const startCol = data.columns[source.droppableId];
    const finishCol = data.columns[destination.droppableId];

    // Moving within same column
    if (startCol === finishCol) {
      const newCardIds = Array.from(startCol.cardIds);
      newCardIds.splice(source.index, 1);
      newCardIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...startCol, cardIds: newCardIds };

      setData((prev) => ({
        ...prev,
        columns: { ...prev.columns, [newColumn.id]: newColumn },
      }));
      return;
    }

    // Moving from one column to another
    const startCardIds = Array.from(startCol.cardIds);
    startCardIds.splice(source.index, 1);
    const newStart = { ...startCol, cardIds: startCardIds };

    const finishCardIds = Array.from(finishCol.cardIds);
    finishCardIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finishCol, cardIds: finishCardIds };
    
    // Update card's columnId property
    const updatedCard = { ...data.cards[draggableId], columnId: finishCol.id };

    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      },
      cards: {
        ...prev.cards,
        [draggableId]: updatedCard
      }
    }));
  }, [data]);

  return {
    data,
    addColumn,
    deleteColumn,
    renameColumn,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
  };
};