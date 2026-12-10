/* eslint-disable no-nested-ternary */
import React, { FormEvent, useEffect } from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  useDisclosure,
  SortDescriptor,
  Form,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { serverFunctions } from '../../utils/serverFunctions';

interface Player {
  name: string;
  nickname: string;
  gamesPlayed: number;
  fouls: number;
  losingPoints: number;
  alivePoints: number;
  winPoints: number;
  hostPoints: number;
  bestPlayerPoints: number;
  guessPoints: number;
  totalPoints: number;
}

const emptyPlayer: Player = {
  name: '',
  nickname: '',
  gamesPlayed: 0,
  fouls: 0,
  losingPoints: 0,
  alivePoints: 0,
  winPoints: 0,
  hostPoints: 0,
  bestPlayerPoints: 0,
  guessPoints: 0,
  totalPoints: 0,
};

const columns = [
  { key: 'name', label: "Ім'я", sortable: true },
  { key: 'nickname', label: 'Нікнейм', sortable: true, required: true },
  { key: 'gamesPlayed', label: 'Ігри', sortable: true },
  { key: 'fouls', label: 'Фоли', sortable: true },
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
  },
  {
    key: 'bestPlayerPoints',
    label: 'Кращий',
    tip: 'Бали за кращого',
    sortable: true,
  },
  {
    key: 'guessPoints',
    label: 'Вгадування',
    tip: 'Бали за вгадування',
    sortable: true,
  },
  { key: 'totalPoints', label: 'Загальні бали', sortable: true },
  { key: 'actions', label: 'Дії' },
];

export default function PlayerTable() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [editingPlayer, setEditingPlayer] = React.useState<Player | null>(null);
  const [hackTable, setHackTable] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);
  const [isAdding, setisAdding] = React.useState(false);
  const [isSubmitRemoving, setisSubmitRemoving] = React.useState('');
  const [isRemoving, setisRemoving] = React.useState<string[]>([]);
  const [prevNickname, setrevNickname] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true); // ✅ Loader state
  const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
    column: 'totalPoints',
    direction: 'descending',
  });

  const [playersList, setPlayersList] = React.useState<Player[]>([]);

  useEffect(() => {
    setIsLoading(true);
    serverFunctions
      .getPlayers()
      .then((p) => setPlayersList(p))
      .catch(console.error)
      .finally(() => setIsLoading(false)); // ✅ turn off loader after data fetch
  }, []);

  const hacksTable = () => setHackTable((prev) => (prev === '' ? '1' : ''));

  const sortedItems = React.useMemo(() => {
    return [...playersList].sort((a, b) => {
      const first = a[sortDescriptor.column as keyof Player];
      const second = b[sortDescriptor.column as keyof Player];
      const cmp = first < second ? -1 : first > second ? 1 : 0;
      return sortDescriptor.direction === 'descending' ? -cmp : cmp;
    });
  }, [sortDescriptor, playersList]);

  const handleAdd = () => {
    setIsEditing(false);
    setEditingPlayer({ ...emptyPlayer });
    onOpen();
  };

  const handleEdit = (player: Player) => {
    setIsEditing(true);
    setrevNickname(player.nickname);
    setEditingPlayer(player);
    onOpen();
  };

  async function handleDelete(player: Player) {
    setisRemoving((prev) => [...prev, player.nickname]);
    hacksTable();
    try {
      const p = await serverFunctions.deletePlayer(player.nickname);
      setPlayersList(p);
    } catch (error) {
      console.error(error);
    } finally {
      setisRemoving((prev) => prev.filter((pl) => pl !== player.nickname));
      hacksTable();
    }
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingPlayer) return;

    setisAdding(true);
    if (isEditing) {
      await serverFunctions
        .updatePlayer(prevNickname, editingPlayer)
        .then((p) => setPlayersList(p))
        .catch(console.error);
    } else {
      await serverFunctions
        .addPlayer(editingPlayer)
        .then((p) => setPlayersList(p))
        .catch(console.error);
    }
    setisAdding(false);
    setrevNickname('');
    onOpenChange();
  };

  const handleInputChange = (key: keyof Player, value: string) => {
    if (editingPlayer) {
      setEditingPlayer((prev) => {
        if (!prev) return prev;
        const newValue =
          key === 'name' || key === 'nickname' ? value : Number(value) || 0;
        return { ...prev, [key]: newValue };
      });
    }
  };

  const confirmDelete = (s: string) => {
    setisSubmitRemoving(s);
    hacksTable();
  };

  const renderCell = React.useCallback(
    (player: Player, columnKey: React.Key) => {
      const value = player[columnKey as keyof Player];
      if (columnKey === 'actions') {
        return (
          <div className="flex items-center gap-2 justify-center">
            {isRemoving.includes(player.nickname) ? (
              <Spinner size="sm" color="warning" />
            ) : isSubmitRemoving === player.nickname ? (
              <>
                <Tooltip content="Підтвердити видалення">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="success"
                    onPress={() => handleDelete(player)}
                  >
                    <Icon icon="lucide:check" width={20} height={20} />
                  </Button>
                </Tooltip>
                <Tooltip content="Скасувати">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="danger"
                    onPress={() => confirmDelete('')}
                  >
                    <Icon icon="lucide:x" width={20} height={20} />
                  </Button>
                </Tooltip>
              </>
            ) : (
              <>
                <Tooltip content="Редагувати">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="warning"
                    onPress={() => handleEdit(player)}
                  >
                    <Icon icon="lucide:pencil" width={20} height={20} />
                  </Button>
                </Tooltip>
                <Tooltip content="Видалити">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="danger"
                    onPress={() => confirmDelete(player.nickname)}
                  >
                    <Icon icon="lucide:trash-2" width={20} height={20} />
                  </Button>
                </Tooltip>
              </>
            )}
          </div>
        );
      }
      return value;
    },
    [isRemoving, isSubmitRemoving]
  );

  return (
    <div className="max-w-[1200px] mx-auto">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner size="lg" color="warning" />
        </div>
      ) : (
        <>
          <Table
            aria-label="Таблиця статистики гравців"
            sortDescriptor={sortDescriptor}
            onSortChange={setSortDescriptor}
            key={hackTable}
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
            <TableBody
              items={sortedItems}
              emptyContent="Немає рядків для відображення."
            >
              {(player) => (
                <TableRow key={player.nickname}>
                  {(columnKey) => (
                    <TableCell>{renderCell(player, columnKey)}</TableCell>
                  )}
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Modal */}
          <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
            <ModalContent>
              {(onClose) => (
                <Form onSubmit={handleSave} className="block">
                  <ModalHeader>
                    {isEditing ? 'Редагування гравця' : 'Додавання гравця'}
                  </ModalHeader>
                  <ModalBody>
                    <div className="grid grid-cols-2 gap-4">
                      {columns.map((column) => {
                        if (column.key === 'actions') return null;
                        const value =
                          editingPlayer?.[column.key as keyof Player] || '';
                        return (
                          <Input
                            key={column.key}
                            label={column.tip || column.label}
                            placeholder={column.label}
                            value={String(value)}
                            isDisabled={isAdding}
                            onValueChange={(v) =>
                              handleInputChange(column.key as keyof Player, v)
                            }
                            type={
                              column.key === 'name' || column.key === 'nickname'
                                ? 'text'
                                : 'number'
                            }
                            isRequired={column.required}
                            validate={(v) => {
                              if (column.key === 'nickname') {
                                if (!v) return "Це поле є обов'язковим";
                                if (
                                  playersList.some(
                                    (p) => String(p.nickname) === String(v)
                                  ) &&
                                  v !== prevNickname
                                ) {
                                  return 'Гравець з таким нікнеймом вже існує';
                                }
                              }
                              return null;
                            }}
                          />
                        );
                      })}
                    </div>
                  </ModalBody>
                  <ModalFooter>
                    <Button color="danger" variant="light" onPress={onClose}>
                      Скасувати
                    </Button>
                    <Button color="primary" isLoading={isAdding} type="submit">
                      {isEditing ? 'Зберегти' : 'Додати'}
                    </Button>
                  </ModalFooter>
                </Form>
              )}
            </ModalContent>
          </Modal>

          {/* FAB */}
          <Button
            isIconOnly
            color="primary"
            size="lg"
            radius="full"
            className="fixed bottom-6 right-6 shadow-lg"
            onPress={handleAdd}
          >
            <Icon icon="lucide:plus" width={24} height={24} />
          </Button>
        </>
      )}
    </div>
  );
}
