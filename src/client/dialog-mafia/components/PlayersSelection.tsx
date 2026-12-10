//eslint-disable @typescript-eslint/ban-ts-comment
//eslint-disable react-hooks/exhaustive-deps
import React, { useEffect } from 'react';
import superjson from 'superjson';
import {
  Card,
  CardBody,
  Button,
  Listbox,
  ListboxItem,
  Spinner,
  ScrollShadow,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { Player } from '../data/player';
import { serverFunctions } from '../../utils/serverFunctions';
import Immunity from '../data/effects/Immunity';

interface StatsPlayer {
  name: string;
  nickname: string;
}

const PLAYERSAVE = 'PLAYERS';
interface Props {
  players: (Player | null)[];
  setPlayers: React.Dispatch<React.SetStateAction<(Player | null)[]>>;
}
export default function App({ players, setPlayers }: Props) {
  const [isLoadingStatPlayers, setIsLoadingStatPlayers] = React.useState(false);
  const [selectedSlotIndex, setSelectedSlotIndex] = React.useState<number>(-1);
  const [statsPlayers, setStatPlayers] = React.useState<StatsPlayer[]>([]);
  const selectedPlayers = React.useMemo(() => {
    return players.filter((player): player is Player => player !== null);
  }, [players]);

  const availablePlayers = React.useMemo(() => {
    return statsPlayers
      .sort((a, b) =>
        a.nickname.toLowerCase().localeCompare(b.nickname.toLowerCase())
      )
      .filter(
        (player) => !selectedPlayers.some((p) => p.nickname === player.nickname)
      );
  }, [selectedPlayers, statsPlayers]);

  const handleAddPlayer = (player: StatsPlayer) => {
    const newGamePlayer = new Player(
      selectedSlotIndex + 1,
      player.name,
      player.nickname
    );

    setPlayers((currentPlayers) => {
      const newPlayers = [...currentPlayers];

      if (selectedSlotIndex === -1) {
        // найти первый null
        const firstNullIndex = newPlayers.findIndex((p) => p === null);
        if (firstNullIndex === -1) {
          // если нет null, ничего не делаем
          return newPlayers;
        }
        newGamePlayer.id = firstNullIndex + 1;
        newPlayers[firstNullIndex] = newGamePlayer;
      } else {
        // стандартная логика при выбранном слоте
        newPlayers[selectedSlotIndex] = newGamePlayer;
      }

      // сохраняем в localStorage
      localStorage.setItem(PLAYERSAVE, superjson.stringify(newPlayers));
      return newPlayers;
    });

    setSelectedSlotIndex(-1);
  };

  const handleRemovePlayer = (index: number) => {
    setPlayers((currentPlayers) => {
      const newPlayers = [...currentPlayers];
      newPlayers[index] = null;
      localStorage.setItem(PLAYERSAVE, superjson.stringify(newPlayers));
      return newPlayers;
    });
  };

  const chert = async () => {
    setIsLoadingStatPlayers(true);
    const statsPlayersResponse = await serverFunctions.getPlayers();
    setStatPlayers(statsPlayersResponse);
    setIsLoadingStatPlayers(false);
  };
  useEffect(() => {
    chert();
  }, []);

  return (
    <div className="flex gap-4 justify-center max-h-[calc(100vh-150px)]">
      <Card className="w-[400px]">
        <CardBody>
          <h2 className="text-xl font-bold mb-4">
            Гравці для гри ({selectedPlayers.length}/15)
          </h2>
          <ScrollShadow hideScrollBar>
            <div className="grid grid-cols-1 gap-2">
              {players.map((player, index) => {
                const isSelected = selectedSlotIndex === index;

                if (player) {
                  return (
                    <Card
                      key={player.id}
                      className={`bg-zinc-700 ${
                        [...player.attributes].some(
                          (e) => e instanceof Immunity
                        )
                          ? 'ring-1 ring-yellow-500 shadow-md shadow-yellow-500/50'
                          : null
                      }`}
                    >
                      <CardBody
                        className={`flex flex-row items-center justify-between pl-4`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{player.id}.</span>
                          <span>{player.nickname}</span>
                          <span className="text-default-500">
                            {player.name}
                          </span>
                        </div>
                        <div>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            color="danger"
                            onPress={() => handleRemovePlayer(index)}
                          >
                            <Icon icon="lucide:x" width={20} height={20} />
                          </Button>
                        </div>
                      </CardBody>
                    </Card>
                  );
                }
                return (
                  <Button
                    key={`empty-${index}`}
                    variant={isSelected ? 'solid' : 'flat'}
                    color={isSelected ? 'primary' : 'default'}
                    className={`justify-start h-[56px] p-4 relative ${
                      isSelected ? 'shadow-lg' : ''
                    }`}
                    onPress={() => setSelectedSlotIndex(index)}
                    startContent={
                      isSelected ? (
                        <Icon
                          icon="lucide:arrow-right"
                          className="absolute -left-5 text-primary animate-bounce-x"
                          width={20}
                          height={20}
                        />
                      ) : null
                    }
                  >
                    <span
                      className={`font-bold ${
                        isSelected ? 'text-primary-foreground' : ''
                      }`}
                    >
                      {index + 1}.
                    </span>
                    <span
                      className={`ml-2 ${
                        isSelected
                          ? 'text-primary-foreground'
                          : 'text-default-400'
                      }`}
                    >
                      {isSelected
                        ? 'Виберіть гравця →'
                        : 'Натисніть щоб вибрати'}
                    </span>
                  </Button>
                );
              })}
            </div>
          </ScrollShadow>
        </CardBody>
      </Card>
      <Card className="w-[400px]">
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Список гравців</h2>
          {isLoadingStatPlayers ? (
            <Spinner size="lg" color="warning" />
          ) : (
            <>
              <ScrollShadow hideScrollBar>
                <Listbox
                  aria-label="Список доступних гравців"
                  onAction={(key) => {
                    const player = availablePlayers.find(
                      (p) => String(p.nickname) === key
                    );
                    if (player) {
                      handleAddPlayer(player);
                    }
                  }}
                  variant="flat"
                  color="primary"
                  disallowEmptySelection
                  className="p-0 gap-0 divide-y divide-default-200 overflow-y-auto"
                  emptyContent={null}
                >
                  {availablePlayers.map((player) => (
                    <ListboxItem
                      key={player.nickname}
                      className={`${
                        selectedSlotIndex !== -1
                          ? 'cursor-pointer hover:bg-primary-100'
                          : ''
                      }`}
                      startContent={
                        <Icon
                          icon={
                            selectedSlotIndex !== -1
                              ? 'lucide:user-plus'
                              : 'lucide:user'
                          }
                          className={`${
                            selectedSlotIndex !== -1
                              ? 'text-primary'
                              : 'text-default-500'
                          }`}
                          width={20}
                          height={20}
                        />
                      }
                    >
                      <div className="flex flex-col">
                        <span className="font-medium">{player.nickname}</span>
                        <span className="text-small text-default-400">
                          {player.name}
                        </span>
                      </div>
                    </ListboxItem>
                  ))}
                </Listbox>
              </ScrollShadow>
              {availablePlayers.length === 0 && (
                <div className="text-center text-default-400 mt-4">
                  Всі гравці вже вибрані
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
