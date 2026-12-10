import React from 'react';
import { Select, SelectItem, SharedSelection } from '@heroui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { DateWithGamesMetadata } from '../../data/GameWithPlayers';

interface GameSelectorProps {
  onGameSelect: (gameNumber: number | null) => void;
  games: DateWithGamesMetadata | null;
}

const GameSelector: React.FC<GameSelectorProps> = ({ onGameSelect, games }) => {
  const handleGameSelection = (keys: SharedSelection) => {
    const selectedKey = Array.from(keys)[0] as string;
    const gameNumber = Number(selectedKey);
    if (gameNumber) {
      onGameSelect(gameNumber);
    } else {
      onGameSelect(null!);
    }
  };
  React.useEffect(() => {
    if (!games || games.gamesMeta.length === 0) {
      onGameSelect(null); // Reset selection if no games are available
    }
  }, [games, onGameSelect]);
  return (
    <div className="flex flex-col gap-4 mb-4">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3 }}
        >
          <Select
            label="Виберіть гру"
            placeholder="Оберіть гру"
            onSelectionChange={handleGameSelection}
          >
            {games &&
              games.gamesMeta.map((game) => (
                <SelectItem
                  key={game.gameNumber.toString()}
                  textValue={`Гра #${game.gameNumber} – ${game.winningFaction}`}
                >
                  Гра #{game.gameNumber} – {game.winningFaction}
                </SelectItem>
              ))}
          </Select>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default GameSelector;
