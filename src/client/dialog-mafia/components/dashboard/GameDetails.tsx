/* eslint-disable no-nested-ternary */
import React from 'react';
import {
  Button,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Tooltip,
  SortDescriptor,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { GameWithPlayers } from '../../data/GameWithPlayers';
import { serverFunctions } from '../../../utils/serverFunctions';
import ColoredStats from '../ColoredStats';

interface GameDetailsProps {
  game: GameWithPlayers;
  onGameDeleted: (gameDate: string, gameNumber: number) => Promise<void>;
  onGameEdited: (game: GameWithPlayers) => void; // Optional callback for when the game is edited
}

const GameDetails: React.FC<GameDetailsProps> = ({
  game,
  onGameDeleted,
  onGameEdited,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [editingPlayer, setEditingPlayer] = React.useState<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editedPlayer, setEditedPlayer] = React.useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
    column: '',
    direction: 'ascending',
  });
  const [isDelitingGame, setIsDelitingGame] = React.useState(false);
  const [isLoadingEditingConfirmation, setIsLoadingEditingConfirmation] =
    React.useState(false);
  const handleEdit = (playerIndex: number) => {
    setEditingPlayer(playerIndex);
    setEditedPlayer({ ...game.players[playerIndex] });
  };

  const handleCancelEdit = () => {
    setEditingPlayer(null);
    setEditedPlayer(null);
  };

  const handleConfirmEdit = async () => {
    if (editingPlayer === null || !editedPlayer) return;
    setIsLoadingEditingConfirmation(true);
    const newGame = { ...game };
    newGame.players[editingPlayer] = editedPlayer;
    serverFunctions
      .updateGameWithPlayers(newGame)
      .then((gameToPush) => {
        onGameEdited(gameToPush);
      })
      .catch((error) => {
        console.error('Error updating player:', error);
      })
      .finally(() => {
        setEditingPlayer(null);
        setEditedPlayer(null);
        setIsLoadingEditingConfirmation(false);
      });
  };

  const handleInputChange = (field: string, value: number) => {
    if (!editedPlayer) return;
    setEditedPlayer({ ...editedPlayer, [field]: Math.max(0, value) });
  };

  const handleDelete = async () => {
    setIsDelitingGame(true);
    await onGameDeleted(game.date, game.gameNumber);
    setIsDelitingGame(false);
    onOpenChange();
  };

  const columns = [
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
    { key: 'actions', label: 'Дії' },
  ];

  const sortedPlayers = React.useMemo(() => {
    return [...game.players].sort((a, b) => {
      const first = a[sortDescriptor.column as keyof typeof a];
      const second = b[sortDescriptor.column as keyof typeof b];
      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === 'descending' ? -cmp : cmp;
    });
  }, [game.players, sortDescriptor.column, sortDescriptor.direction]);

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">
          Гра #{game.gameNumber} - {game.date}
        </h2>
        <Button color="danger" onPress={onOpen}>
          Видалити
        </Button>
      </div>

      <p className="mb-4">
        <strong>Фракція-переможець:</strong> {game.winningFaction}
      </p>

      <Table
        aria-label="Дані гравців"
        removeWrapper
        sortDescriptor={sortDescriptor}
        onSortChange={setSortDescriptor}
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
          {sortedPlayers.map((player, index) => (
            <TableRow key={player.nickname}>
              {columns.map((column) => {
                if (column.key === 'actions') {
                  return (
                    <TableCell>
                      {isLoadingEditingConfirmation &&
                        editingPlayer === index && (
                          <div className="flex justify-center items-center h-[32px] w-[32px] gap-2">
                            <Spinner size="sm" color="warning" />
                          </div>
                        )}
                      {editingPlayer === index &&
                        !isLoadingEditingConfirmation && (
                          <div className="flex justify-center gap-2">
                            <Tooltip content="Підтвердити">
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="success"
                                onPress={handleConfirmEdit}
                              >
                                <Icon
                                  icon="lucide:check"
                                  width={20}
                                  height={20}
                                />
                              </Button>
                            </Tooltip>
                            <Tooltip content="Скасувати">
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="danger"
                                onPress={handleCancelEdit}
                              >
                                <Icon icon="lucide:x" width={20} height={20} />
                              </Button>
                            </Tooltip>
                          </div>
                        )}
                      {editingPlayer !== index && (
                        <Tooltip content="Редагувати">
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            color="warning"
                            onPress={() => handleEdit(index)}
                          >
                            <Icon icon="lucide:pencil" width={20} height={20} />
                          </Button>
                        </Tooltip>
                      )}
                    </TableCell>
                  );
                }
                return (
                  <TableCell key={column.key}>
                    {editingPlayer === index && column.editable ? (
                      <Input
                        type="number"
                        min="0"
                        value={editedPlayer[column.key].toString()}
                        onChange={(e) =>
                          handleInputChange(column.key, Number(e.target.value))
                        }
                      />
                    ) : (
                      player[column.key as keyof typeof player]
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Логи гри</h3>
        <ColoredStats stats={game.stats} />
      </div>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            Підтвердження видалення
          </ModalHeader>
          <ModalBody>
            <p>Ви впевнені, що хочете видалити цю гру?</p>
          </ModalBody>
          <ModalFooter>
            <Button color="danger" variant="light" onPress={onOpenChange}>
              Скасувати
            </Button>
            <Button
              color="primary"
              isLoading={isDelitingGame}
              onPress={() => {
                handleDelete();
              }}
            >
              Підтвердити
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default GameDetails;
