import React from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Select,
  SelectItem,
} from '@heroui/react';
import { serverFunctions } from '../../../utils/serverFunctions';
import { GameWithPlayers } from '../../data/GameWithPlayers';

const PlayerStatistics: React.FC = () => {
  const [games, setGames] = React.useState<GameWithPlayers[]>([]);
  const [selectedPlayer, setSelectedPlayer] = React.useState<string>('');

  React.useEffect(() => {
    const fetchGames = async () => {
      const fetchedGames = await serverFunctions.getAllGamesWithPlayers();
      setGames(fetchedGames);
    };
    fetchGames();
  }, []);

  const players = React.useMemo(() => {
    const playerSet = new Set<string>();
    games.forEach((game) => {
      game.players.forEach((player) => {
        playerSet.add(player.name);
      });
    });
    return Array.from(playerSet);
  }, [games]);

  const playerStats = React.useMemo(() => {
    if (!selectedPlayer) return [];
    return games
      .filter((game) =>
        game.players.some((player) => player.name === selectedPlayer)
      )
      .map((game) => {
        const playerData = game.players.find(
          (player) => player.name === selectedPlayer
        )!;
        return {
          date: game.date,
          gameNumber: game.gameNumber,
          role: playerData.role,
          totalPoints: playerData.totalPoints,
          winningFaction: game.winningFaction,
        };
      });
  }, [selectedPlayer, games]);

  return (
    <div>
      <Select
        label="Виберіть гравця"
        placeholder="Оберіть гравця для перегляду статистики"
        className="mb-4"
        onChange={(e) => setSelectedPlayer(e.target.value)}
      >
        {players.map((player) => (
          <SelectItem key={player}>{player}</SelectItem>
        ))}
      </Select>

      {selectedPlayer && (
        <Table aria-label="Статистика гравця" removeWrapper>
          <TableHeader>
            <TableColumn>Дата</TableColumn>
            <TableColumn>Номер гри</TableColumn>
            <TableColumn>Роль</TableColumn>
            <TableColumn>Загальні бали</TableColumn>
            <TableColumn>Фракція-переможець</TableColumn>
          </TableHeader>
          <TableBody>
            {playerStats.map((stat, index) => (
              <TableRow key={index}>
                <TableCell>{stat.date}</TableCell>
                <TableCell>{stat.gameNumber}</TableCell>
                <TableCell>{stat.role}</TableCell>
                <TableCell>{stat.totalPoints}</TableCell>
                <TableCell>{stat.winningFaction}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default PlayerStatistics;
