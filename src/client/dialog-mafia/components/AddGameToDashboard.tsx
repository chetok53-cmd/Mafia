import React from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Select,
  SelectItem,
  Input,
  Tooltip,
  SortDescriptor,
  ScrollShadow,
} from '@heroui/react';
import GameSVC from '../data/GameSVC';
import { GameWithPlayers, playerStats } from '../data/GameWithPlayers';
import { serverFunctions } from '../../utils/serverFunctions';

const columns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: "Ім'я", sortable: true },
  { key: 'nickname', label: 'Нікнейм', sortable: true },
  { key: 'role', label: 'Роль', sortable: true },
  { key: 'fouls', label: 'Фоли', sortable: true, editable: true },
  {
    key: 'losingPoints',
    label: 'Програш',
    tip: 'Бали за програш',
    sortable: true,
  },
  {
    key: 'alivePoints',
    label: 'Виживання',
    tip: 'Бали за виживання',
    sortable: true,
  },
  {
    key: 'winPoints',
    label: 'Перемога',
    tip: 'Бали за виграш',
    sortable: true,
  },
  {
    key: 'hostPoints',
    label: 'Ведучий',
    tip: 'Бали від ведучого',
    sortable: true,
    editable: true,
  },
  {
    key: 'bestPlayerPoints',
    label: 'Кращий',
    tip: 'Бали за кращого',
    sortable: true,
    editable: true,
  },
  {
    key: 'guessPoints',
    label: 'Вгадування',
    tip: 'Бали за вгадування',
    sortable: true,
    editable: true,
  },
  {
    key: 'totalPoints',
    label: 'Загальні',
    tip: 'Загальні бали',
    sortable: true,
  },
];

interface AddGameModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onGameAdded: () => void;
  onGameEndedWithoutSaving: () => void;
  game: GameSVC; // Твой объект с методами getAllPlayers(), getFactions(), recalculatePoints()
}

const AddGameModal: React.FC<AddGameModalProps> = ({
  isOpen,
  onOpenChange,
  onGameAdded,
  onGameEndedWithoutSaving,
  game,
}) => {
  const [isSelectOpen, setIsSelectOpen] = React.useState(false);
  const [winningFaction, setWinningFaction] = React.useState<string[]>([]);
  const [players, setPlayers] = React.useState<playerStats[]>([]);
  const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
    column: '',
    direction: 'ascending',
  });
  const [isConfirmingSave, setIsConfirmingSave] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && game) {
      const gamePlayers = game.getAllPlayers();

      setPlayers((prevPlayers) => {
        if (!prevPlayers || prevPlayers.length === 0) {
          // Если players пустой — создаём новый
          return gamePlayers.map((p) => ({
            id: p.id,
            name: p.name,
            nickname: p.nickname,
            role: p.parent!.name,
            fouls: p.fouls,
            losingPoints: 0,
            alivePoints: 0,
            winPoints: 0,
            hostPoints: 0,
            bestPlayerPoints: 0,
            guessPoints: 0,
            totalPoints: 0,
          }));
        }
        // Если players уже есть — обновляем поля name, nickname, role и fouls
        // а остальные поля оставляем как были (например, пользователь мог их менять)
        return prevPlayers.map((prevP) => {
          // Найти игрока из game по name или id (зависит от данных)
          const gameP = gamePlayers.find(
            (gp) => gp.nickname === prevP.nickname
          );

          if (!gameP) {
            // Если игрока нет в game (например, он ушёл), можно оставить прежнего или отфильтровать (зависит от логики)
            return prevP;
          }

          return {
            ...prevP,
            // Обновляем только базовые данные с game
            name: gameP.name,
            nickname: gameP.nickname,
            role: gameP.parent!.name,
            fouls: gameP.fouls,
            // остальные поля (баллы) оставляем прежними
          };
        });
      });
    }
  }, [isOpen, game]);

  const factions = React.useMemo(() => game.getFactions(), [game]);

  const handleRemoveAllPoints = () => {
    const gamePlayers = game.getAllPlayers();

    setPlayers(
      gamePlayers.map((p) => ({
        id: p.id,
        name: p.name,
        nickname: p.nickname,
        role: p.parent!.name,
        fouls: p.fouls,
        losingPoints: 0,
        alivePoints: 0,
        winPoints: 0,
        hostPoints: 0,
        bestPlayerPoints: 0,
        guessPoints: 0,
        totalPoints: 0,
      }))
    );
  };
  const handleFactionChange = (faction: string[]) => {
    let newSelected = faction;
    if (faction.length === 0) {
      setWinningFaction([]);
      const recalculated = game.recalculatePoints(players, newSelected);
      setPlayers(recalculated);
      return;
    }
    if (faction.length > 2) {
      // Сохраняем только последние два выбранные
      newSelected = faction.slice(-2);
    }

    setWinningFaction(newSelected);
    const recalculated = game.recalculatePoints(players, newSelected);
    setPlayers(recalculated);
  };
  type NumericFields =
    | 'fouls'
    | 'losingPoints'
    | 'alivePoints'
    | 'winPoints'
    | 'hostPoints'
    | 'bestPlayerPoints'
    | 'guessPoints'
    | 'totalPoints';
  const handleChangePoints = (index: number, field: string, value: number) => {
    const newPlayers = [...players];
    newPlayers[index][field as NumericFields] = Math.max(0, value);
    setPlayers(newPlayers);
  };

  const recalculateTotalPoints = (p: playerStats) => {
    return p.fouls < 3
      ? (p.losingPoints || 0) +
          (p.alivePoints || 0) +
          (p.winPoints || 0) +
          (p.hostPoints || 0) +
          (p.bestPlayerPoints || 0) +
          (p.guessPoints || 0)
      : -5;
  };
  const handleSave = async () => {
    setIsConfirmingSave(true);
    let morethan1 = `Нічия: `;
    if (winningFaction.length > 1) {
      morethan1 += winningFaction.join(', ');
    }
    const formattedFaction =
      winningFaction.length === 1 ? winningFaction[0] : morethan1;
    const record: Omit<GameWithPlayers, 'date' | 'gameNumber'> = {
      winningFaction: formattedFaction,
      players: players.map((p) => ({
        name: p.name,
        nickname: p.nickname,
        role: p.role,
        fouls: p.fouls,
        losingPoints: p.losingPoints,
        alivePoints: p.alivePoints,
        winPoints: p.winPoints,
        hostPoints: p.hostPoints,
        bestPlayerPoints: p.bestPlayerPoints,
        guessPoints: p.guessPoints,
        totalPoints: 0, // НЕ отправляем, бек пересчитает формулой
      })),
      stats: game.stats, // Можно сделать поле для логов
    };

    await serverFunctions.addGameWithPlayers(record);
    setIsConfirmingSave(false);
    onGameAdded();
    onOpenChange(false);
  };

  const sortedPlayers = React.useMemo(() => {
    return players.sort((a, b) => {
      const first = a[sortDescriptor.column as keyof typeof a];
      const second = b[sortDescriptor.column as keyof typeof b];
      // eslint-disable-next-line no-nested-ternary
      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === 'descending' ? -cmp : cmp;
    });
  }, [players, sortDescriptor.column, sortDescriptor.direction]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="5xl"
      className="max-w-[1200px] mx-auto max-h-[90vh]"
    >
      <ModalContent className="">
        <ModalHeader>Додати нову гру</ModalHeader>
        <ModalBody>
          <div className="flex flex-row gap-2 mb-4 items-center">
            <Select
              isClearable
              size="sm"
              label="Фракція-переможець"
              placeholder="Оберіть фракцію"
              selectedKeys={winningFaction.length > 0 ? winningFaction : []}
              onSelectionChange={(keys) => {
                handleFactionChange(Array.from(keys) as string[]);
                setIsSelectOpen(!isSelectOpen);
              }}
              selectionMode="multiple"
              isOpen={isSelectOpen}
              onOpenChange={setIsSelectOpen}
              className="max-w-[300px]"
            >
              {factions.map((f: string) => (
                <SelectItem key={f}>{f}</SelectItem>
              ))}
            </Select>
            <Button
              variant="shadow"
              color="danger"
              onPress={handleRemoveAllPoints}
              size="md"
            >
              Скинути всі бали
            </Button>
          </div>

          <ScrollShadow className="flex flex-row gap-2" hideScrollBar>
            <Table
              isHeaderSticky
              aria-label="Гравці гри"
              removeWrapper
              className="max-h-[600px]"
              sortDescriptor={sortDescriptor}
              onSortChange={setSortDescriptor}
              classNames={{
                td: 'p-1',
                th: 'p-1',
                tr: 'p-1',
              }}
            >
              <TableHeader>
                {columns.map((column) => (
                  <TableColumn
                    key={column.key}
                    allowsSorting={column.sortable}
                    align={column.key === 'actions' ? 'center' : 'start'}
                  >
                    {column.tip ? (
                      <Tooltip content={column.tip}>
                        <span>{column.label}</span>
                      </Tooltip>
                    ) : (
                      column.label
                    )}
                  </TableColumn>
                ))}
              </TableHeader>
              <TableBody>
                {sortedPlayers.map((p, i) => (
                  <TableRow key={p.nickname}>
                    <TableCell>{p.id}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.nickname}</TableCell>
                    <TableCell>{p.role}</TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.fouls.toString()}
                        onChange={(e) =>
                          handleChangePoints(i, 'fouls', Number(e.target.value))
                        }
                        className="w-16"
                        endContent={null}
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.losingPoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'losingPoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.alivePoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'alivePoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.winPoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'winPoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.hostPoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'hostPoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.bestPlayerPoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'bestPlayerPoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={p.guessPoints.toString()}
                        onChange={(e) =>
                          handleChangePoints(
                            i,
                            'guessPoints',
                            Number(e.target.value)
                          )
                        }
                        className="w-16"
                      />
                    </TableCell>

                    <TableCell>{recalculateTotalPoints(p)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollShadow>
        </ModalBody>
        <ModalFooter className="flex justify-between">
          <Button color="danger" onPress={onGameEndedWithoutSaving}>
            Вийти без збереження
          </Button>
          <div className="flex gap-2">
            <Button
              color="danger"
              variant="light"
              onPress={() => onOpenChange(false)}
            >
              Скасувати
            </Button>
            <Button
              color="success"
              onPress={handleSave}
              isDisabled={winningFaction.length === 0}
              isLoading={isConfirmingSave}
            >
              Зберегти та вийти
            </Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddGameModal;
