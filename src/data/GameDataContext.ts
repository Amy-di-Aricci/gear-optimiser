import { createContext, useContext } from 'react';
import type { TGameData } from './gameData';

export const GameDataContext = createContext<TGameData | null>(null);

/** Game data for components below <GameDataProvider>, which waits until it's loaded. */
export const useGameData = (): TGameData => {
  const gameData = useContext(GameDataContext);
  if (!gameData) {
    throw new Error('useGameData must be used inside <GameDataProvider>');
  }
  return gameData;
};
