import React from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import {
  DateWithGamesMetadata,
  GameWithPlayers,
} from '../../data/GameWithPlayers';
import PlayerStatistics from './PlayerStatistics';
import GameSelector from './GameSelector';
import GameDetails from './GameDetails';
import { serverFunctions } from '../../../utils/serverFunctions';
import DatePicker from './GameDatePicker';

interface GameManagementDashboardProps {
  availableDates: DateWithGamesMetadata[];
  onGameMetaChange: () => void;
}
const GameManagementDashboard: React.FC<GameManagementDashboardProps> = ({
  availableDates,
  onGameMetaChange,
}) => {
  const [selectedGame, setSelectedGame] =
    React.useState<GameWithPlayers | null>(null);
  const [selectionGameMetadata, setSelectionGameMetadata] =
    React.useState<DateWithGamesMetadata | null>(null);
  const [showStatistics, setShowStatistics] = React.useState(false);
  const [isLoadingGame, setIsLoadingGame] = React.useState(false);

  const handleDateSelection = (date: Date | null) => {
    if (date) {
      setSelectionGameMetadata(
        availableDates.find(
          (d) => d.date === date.toISOString().split('T')[0]
        ) || null
      );
      setSelectedGame(null);
    } else {
      setSelectionGameMetadata(null);
      setSelectedGame(null);
    }
  };
  // Функция удаления игры, которую прокинем в GameDetails
  const handleGameDeleted = async (gameDate: string, gameNumber: number) => {
    try {
      await serverFunctions.deleteGameWithPlayers(gameDate, gameNumber);

      // Если удалена выбранная игра, сбросить selection
      if (selectedGame?.gameNumber === gameNumber) {
        setSelectedGame(null);
        setSelectionGameMetadata(null);
      }
      onGameMetaChange();
    } catch (error) {
      console.error('Error deleting game:', error);
    }
  };

  // Обработчик выбора игры из GameSelector
  const handleGameSelect = (gameNumber: number | null) => {
    if (gameNumber === null) {
      setSelectedGame(null);
      return;
    }
    setIsLoadingGame(true);
    serverFunctions
      .getGameWithPlayers(selectionGameMetadata!.date, gameNumber)
      .then((game) => {
        if (!game) {
          console.error('Game not found');
          return;
        }
        setSelectedGame(game);
      })
      .catch((error) => {
        console.error('Error fetching game:', error);
      })
      .finally(() => {
        setIsLoadingGame(false);
      });
  };
  const onGameEdited = (game: GameWithPlayers) => {
    setSelectedGame(game);
  };
  return (
    <div className="max-w-[1200px] mx-auto">
      <Card className="w-full">
        <CardHeader className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Панель управління іграми</h1>
          <Button
            color="primary"
            onPress={() => setShowStatistics(!showStatistics)}
            startContent={
              <Icon icon={showStatistics ? 'lucide:x' : 'lucide:bar-chart-2'} />
            }
          >
            {showStatistics ? 'Приховати статистику' : 'Показати статистику'}
          </Button>
        </CardHeader>
        <Divider />
        <CardBody>
          {showStatistics ? (
            <PlayerStatistics />
          ) : (
            <div className="flex flex-col gap-4">
              <DatePicker
                availableDates={availableDates}
                onChange={handleDateSelection}
              />
              <GameSelector
                onGameSelect={handleGameSelect}
                games={selectionGameMetadata}
              />
              {selectedGame && !isLoadingGame && (
                <GameDetails
                  game={selectedGame}
                  onGameDeleted={handleGameDeleted} // Прокидываем функцию удаления
                  onGameEdited={onGameEdited}
                />
              )}
              {isLoadingGame && (
                <div className="flex justify-center items-center h-64">
                  <Spinner size="lg" color="warning" />
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default GameManagementDashboard;
