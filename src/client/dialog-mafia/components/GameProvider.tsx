import React, { createContext, useContext } from 'react';
import { observer } from 'mobx-react-lite';
import GameSVC from '../data/GameSVC';

interface GameContextType {
  game: GameSVC;
}
interface ObservedChildrenProps {
  children: React.ReactNode;
}

const GameContext = createContext<GameContextType | null>(null);
const ObservedChildren = observer(({ children }: ObservedChildrenProps) => {
  return <>{children}</>;
});
export const GameProvider: React.FC<{
  gameSVC: GameSVC;
  children: React.ReactNode;
}> = ({ gameSVC, children }) => {
  return (
    <GameContext.Provider value={{ game: gameSVC }}>
      <ObservedChildren>{children}</ObservedChildren>
    </GameContext.Provider>
  );
};

export const useGame = (): GameSVC => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context.game;
};
