import {
  Button,
  Navbar,
  NavbarContent,
  NavbarItem,
  Tab,
  Tabs,
} from '@heroui/react';
import React from 'react';
import PlayerTable from './PlayersTable';
import PlayerSelection from './PlayersSelection';
import Player from '../data/player';
import GameManagementDashboard from './dashboard/GameManagementDashboard';
import { DateWithGamesMetadata } from '../data/GameWithPlayers';

interface Props {
  players: (Player | null)[];
  setPlayers: React.Dispatch<React.SetStateAction<(Player | null)[]>>;
  nextStep: () => void;
  gamesMetadata: DateWithGamesMetadata[];
  onGameMetaChange: () => void;
}
const PlayerSettings = ({
  players,
  setPlayers,
  nextStep,
  gamesMetadata,
  onGameMetaChange,
}: Props) => {
  return (
    <>
      <Navbar className="bg-zinc-900 shadow-4">
        <NavbarContent justify="start">
          <NavbarItem>
            <Button isDisabled variant="solid" color="primary">
              Попередній крок
            </Button>
          </NavbarItem>
        </NavbarContent>
        <NavbarContent justify="center">
          <NavbarItem>
            <h1 className="font-bold text-xl">Налаштування гравців</h1>
          </NavbarItem>
        </NavbarContent>
        <NavbarContent justify="end">
          <NavbarItem>
            <Button onPress={nextStep} variant="solid" color="primary">
              Наступний крок
            </Button>
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <main className="flex flex-col align-center">
        <Tabs
          aria-label="1st"
          className="mx-auto max-w-[1200px] mt-4"
          align-center
          size="lg"
        >
          <Tab key="players" title="Додавання гравців">
            <PlayerSelection players={players} setPlayers={setPlayers} />
          </Tab>
          <Tab key="table" title="Таблиця гравців">
            <PlayerTable />
          </Tab>
          <Tab key="stats" title="Статистика ігор">
            <GameManagementDashboard
              availableDates={gamesMetadata}
              onGameMetaChange={onGameMetaChange}
            />
          </Tab>
        </Tabs>
      </main>
    </>
  );
};
export default PlayerSettings;
