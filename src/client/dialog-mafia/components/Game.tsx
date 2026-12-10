/* eslint-disable no-nested-ternary */
import {
  Accordion,
  AccordionItem,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Navbar,
  NavbarContent,
  NavbarItem,
  ScrollShadow,
  Select,
  SelectItem,
  Tooltip,
  useDisclosure,
} from '@heroui/react';
import type { Selection } from '@heroui/react';
import { Icon } from '@iconify/react';
import { observer } from 'mobx-react-lite';
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Role from '../data/roles/role';
import Player from '../data/player';
import {
  saveGameState,
  getLengthOfStates,
  clearLSGameState,
  removeFirstState,
} from '../utils/LocalStorageGameSVCSaver';
import { TimeOfDay } from './TimesOfDay';
import {
  AliveStatus,
  BlockedOrDeadOrSkipInRolesTurn,
  ColorsOfRoles,
  Fractions,
  TimesOfDay,
  Voting,
} from '../data/enums';
import PlayerFoulsOrWarnings from './PlayerFoulsOrWarnings';
import { StopwatchDisplay } from './stopwatch-display';
import Action from '../data/actions/action';
import Blocked from '../data/effects/BlockedA';
import Avenger from '../data/roles/CivilAvenger';
import ColoredStats from './ColoredStats';
import Doctor from '../data/roles/CivilDoctor';
import BlockedToVote from '../data/effects/BlockedToVote';
import Journalist from '../data/roles/CivilJournalist';
import Patrol from '../data/roles/CivilPatrol';
import Illusioned from '../data/effects/Illusioned';
import Saboteur from '../data/roles/CivilSaboteur';
import Optimist from '../data/roles/CivilOptimist';
import Herbed from '../data/effects/Herbed';
import Detective from '../data/roles/CivilDetective';
import Witness from '../data/roles/CivilWitness';
import AddGameModal from './AddGameToDashboard';
import ThemeSwitch from './RoundSwitch';
import GameSVC from '../data/GameSVC';
import MyButton from './spanButton';
import SurgicalBlocked from '../data/effects/SurgicalBlocked';
import BlockedToTalk from '../data/effects/BlockedToTalk';
import { getEffectsRegistry } from '../data/effects/_RegistryEffects';
import Plagued from '../data/effects/Plagued';
import Immunity from '../data/effects/Immunity';
import Effect from '../data/effects/effect';
import VotingModal from './VotingModal';

interface Props {
  nextStep: () => void;
  undoGameState: () => void;
  clearGameState: () => void;
  onGameSaved: () => void;
  gameState: GameSVC;
}
const Game = observer(
  ({
    nextStep,
    undoGameState,
    clearGameState,
    onGameSaved,
    gameState,
  }: Props) => {
    // const gam = useGame();
    // тикер для ререндеров
    const [, setTick] = React.useState(0);

    React.useEffect(() => {
      const unsubscribe = gameState.subscribe(() => setTick((t) => t + 1));
      return unsubscribe;
    }, [gameState]);
    const game = gameState;
    const [isOpenEndGame, setIsOpenEndGame] = React.useState(false);
    const handleOpenChange = (open: boolean) => setIsOpenEndGame(open);
    const [isOpenVoting, setIsisOpenVoting] = React.useState(false);
    const handleOpenVoting = (open: boolean) => setIsisOpenVoting(open);

    const handleAddGameWithoutSaving = () => {
      clearGameState();
      clearLSGameState();
      nextStep();
    };
    const handleGameAdded = () => {
      onGameSaved();
      clearGameState();
      clearLSGameState();
      nextStep();
    };
    const [expandedKeys, setExpandedKeys] = React.useState<Selection>(
      new Set([])
    );
    const time = React.useRef(0);
    const [isRunning, setIsRunning] = React.useState(false);
    const [selectedPlayers, setSelectedPlayers] = React.useState<Player[]>([]);
    const [selectedAction, setSelectedAction] = React.useState<Action | null>(
      null
    );
    const [actionReturnValue, setActionReturnValue] = React.useState<
      boolean | Player[] | null
    >(null);
    const [selectedEjection, setSelectedEjection] =
      React.useState<boolean>(false);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [copyState, setCopyState] = React.useState<
      'idle' | 'copying' | 'success' | 'error'
    >('idle');

    const handleCopy = async () => {
      setCopyState('copying');
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(game.stats);
        } else {
          // Fallback for non-secure contexts
          const textArea = document.createElement('textarea');
          textArea.value = game.stats;
          textArea.style.position = 'fixed';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          try {
            document.execCommand('copy');
          } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
            throw err;
          }
          document.body.removeChild(textArea);
        }
        setCopyState('success');
      } catch (err) {
        console.error('Failed to copy text: ', err);
        setCopyState('error');
      } finally {
        setTimeout(() => setCopyState('idle'), 2000);
      }
    };

    const getCopyButtonContent = () => {
      switch (copyState) {
        case 'copying':
          return (
            <Icon icon="lucide:loader-2" className="w-4 h-4 animate-spin" />
          );
        case 'success':
          return <Icon icon="lucide:check" className="w-4 h-4" />;
        case 'error':
          return <Icon icon="lucide:alert-circle" className="w-4 h-4" />;
        default:
          return <Icon icon="lucide:copy" className="w-4 h-4" />;
      }
    };

    const getCopyTooltipContent = () => {
      switch (copyState) {
        case 'copying':
          return 'Copying...';
        case 'success':
          return 'Copied!';
        case 'error':
          return 'Failed to copy';
        default:
          return 'Copy to clipboard';
      }
    };

    const handleClickEjectBoth = (b: boolean) => {
      if (b === selectedEjection) {
        setSelectedEjection(!b);
      } else {
        setSelectedEjection(b);
      }
    };
    const handleExpandAccardion = () => {
      const tempSetKeys: Selection = new Set();
      game.getAllPlayers().forEach((p) => {
        if (
          (game.getCurrentTurn instanceof Role &&
            game.getCurrentTurn.players.has(p)) ||
          (game.getCurrentTurn instanceof Player && game.getCurrentTurn === p)
        ) {
          tempSetKeys.add(p.nickname);
        }
      });
      setExpandedKeys(tempSetKeys);
    };
    const isBlockedOrAllDead = (): BlockedOrDeadOrSkipInRolesTurn => {
      if (game.getCurrentTurn instanceof Role) {
        const players = Array.from(game.getCurrentTurn.players);
        const iPlrs = players.filter((p) => p.status === AliveStatus.ALIVE);
        if (
          players.every(
            (p) =>
              p.status === AliveStatus.DEAD &&
              !(game.getCurrentTurn instanceof Avenger) &&
              !(game.getCurrentTurn instanceof Optimist) &&
              !(game.getCurrentTurn instanceof Witness)
          )
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.ALLDEAD;
        }
        if (
          players.some((p) => {
            const pAttrs = [...p.attributes];

            return (
              pAttrs.some((e) => e instanceof Blocked) &&
              !pAttrs.some((e) => e instanceof Herbed)
            );
          })
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.ROLEBLOCKED;
        }
        if (
          players.length > 0 &&
          players.every((p) => {
            const pAttrs = [...p.attributes];
            return (
              pAttrs.some((e) => e instanceof SurgicalBlocked) &&
              !pAttrs.some((e) => e instanceof Herbed)
            );
          })
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.ROLESURGICALBLOCKED;
        }

        if (
          iPlrs.length > 0 &&
          iPlrs.every((p) =>
            [...p.attributes].some((e) => e instanceof Illusioned)
          )
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.ROLEILLUSIONED;
        }
      }
      if (game.getCurrentTurn instanceof Player) {
        if (
          [...game.getCurrentTurn.attributes].some(
            (e) => e instanceof BlockedToVote
          )
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKED;
        }
        if (
          [...game.getCurrentTurn.attributes].some(
            (e) => e instanceof BlockedToTalk
          )
        ) {
          return BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKEDTOTALK;
        }
      }
      return BlockedOrDeadOrSkipInRolesTurn.SKIPPED;
    };
    const handleAction = () => {
      if (game.getCurrentTurn instanceof Role) {
        if (
          !!selectedAction &&
          selectedPlayers.length === selectedAction.targetLimit
        ) {
          if (selectedAction.returnable) selectedAction.executed = true;
          selectedAction.execute(selectedPlayers);
          selectedAction.executed = false;
        } else {
          const variant = isBlockedOrAllDead();
          game.appendStats(`${game.currentTurn} не діяла через: ${variant}`);
          game.getCurrentTurn.actions.forEach((a) => {
            a.setPrevTarget([]);
          });
        }
      }
      if (game.getCurrentTurn instanceof Player) {
        const player = game.getCurrentTurn;
        const blocked = isBlockedOrAllDead();
        if (game.skipVoting === true && game.electionDay === Voting.FIRST) {
          if (blocked === BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKEDTOTALK) {
            game.appendStats(
              `#${player.id} ${player.nickname} не поговорив (Голосування скасовано и замовчано)`
            );
          } else {
            game.appendStats(
              `#${player.id} ${player.nickname} поговорив (Голосування скасовано)`
            );
          }
        } else if (blocked === BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKED) {
          const tempVotes = player.votes;
          player.setVotes(0);
          player.vote(selectedPlayers[0]);
          player.setVotes(tempVotes);
          game.appendStats(
            `${BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKED} - #${player.id} ${player.nickname}`
          );
        } else if (selectedPlayers.length === 1) {
          const { votes } = player;
          player.vote(selectedPlayers[0]);
          game.appendStats(
            `#${player.id} ${player.nickname} віддав голоси (${votes}) в #${selectedPlayers[0].id} ${selectedPlayers[0].nickname}`
          );
        } else if (player && game.electionDay === Voting.FIRST) {
          player.vote(player);
          game.appendStats(
            `Гравець #${player.id} ${player.nickname} прогалусовав за себе`
          );
        } else {
          game.appendStats(
            `Гравець #${player.id} ${player.nickname} не проголосував`
          );
        }
      }
      if (game.currentTurn === Voting.MIDDLE) {
        game.kickBoth = selectedEjection;
      }
      setSelectedPlayers([]);
      setSelectedAction(null);
      setActionReturnValue(null);
    };
    const handleSelectPlayer = (p: Player) => {
      const currentTurn = game.getCurrentTurn;

      if (!(currentTurn instanceof Role || currentTurn instanceof Player)) {
        return; // Выходим, если текущий ход не принадлежит Role или Player
      }

      setSelectedPlayers((currentPlayers) => {
        const isSelected = currentPlayers.some(
          (sp) => sp.nickname === p.nickname
        );
        let updatedPlayers = isSelected
          ? currentPlayers.filter((sp) => sp.nickname !== p.nickname) // Удаляем, если уже выбран
          : [...currentPlayers, p]; // Добавляем, если ещё нет в списке

        // Если текущий ход у Role — ограничиваем по targetLimit
        if (
          currentTurn instanceof Role &&
          selectedAction &&
          updatedPlayers.length > 0
        ) {
          if (
            !isSelected &&
            updatedPlayers.length > selectedAction.targetLimit
          ) {
            updatedPlayers = updatedPlayers.slice(1); // Убираем первого, если лимит превышен
          }

          // Если действие возвращает значение, обновляем состояние
          if (selectedAction.returnable) {
            const returnValue = selectedAction.execute(updatedPlayers);
            if (
              typeof returnValue === 'boolean' ||
              (Array.isArray(returnValue) && returnValue[0] instanceof Player)
            ) {
              setActionReturnValue(returnValue);
            } else {
              setActionReturnValue(null);
            }
          }
        }

        // Если текущий ход у Player, можно добавить дополнительную логику
        if (currentTurn instanceof Player) {
          if (!isSelected && updatedPlayers.length > 1) {
            updatedPlayers = updatedPlayers.slice(1); // Убираем первого, если лимит превышен
          }
        }

        return updatedPlayers;
      });
    };

    const handleSelectAction = (a: Action) => {
      // Если уже выбрано такое же действие, сбрасываем его и очищаем выбранных игроков
      if (selectedAction?.name === a.name) {
        setSelectedAction(null);
        setActionReturnValue(null);
        setSelectedPlayers([]);
      } else {
        // При выборе нового действия очищаем выбранных игроков
        setSelectedAction(a);
        setActionReturnValue(null);
        setSelectedPlayers([]);
      }
    };
    const intervalRef = React.useRef<number | null>(null);
    const getTimeStyles = (t: TimesOfDay) => {
      switch (t) {
        case TimesOfDay.MORNING:
          return {
            background: ['#27272a', 'rgb(87, 155, 238)'],
            circleColor: '#fb923c',
            glowColor: 'rgba(251, 146, 60, 0.5)',
            yPosition: 'calc(100% - 60px)', // Половина круга торчит
            rays: true,
            isMoon: false,
          };
        case TimesOfDay.MIDDAY:
          return {
            background: ['#27272a', 'rgb(34, 234, 252)'],
            circleColor: '#facc15',
            glowColor: 'rgba(250, 204, 21, 0.5)',
            yPosition: 'calc(50% - 60px)', // Центр блока
            rays: true,
            isMoon: false,
          };
        case TimesOfDay.EVENING:
          return {
            background: ['#27272a', 'rgb(235, 81, 81)'],
            circleColor: '#f87171',
            glowColor: 'rgba(248, 113, 113, 0.5)',
            yPosition: 'calc(100% - 60px)', // Половина круга торчит
            rays: false,
            isMoon: false,
          };
        case TimesOfDay.NIGHT:
          return {
            background: ['#27272a', 'rgb(30, 41, 59)'],
            circleColor: '#e2e8f0',
            glowColor: 'rgba(226, 232, 240, 0.3)',
            yPosition: 'calc(50% - 60px)', // Центр блока
            rays: false,
            isMoon: true,
          };
        default:
          return {
            background: ['#27272a', '#27272a'],
            circleColor: 'black',
            glowColor: 'transparent',
            yPosition: 'calc(50% - 48px)',
            rays: false,
            isMoon: false,
          };
      }
    };
    const currentStyles = getTimeStyles(game.currentTime);
    // Эффект, который запускает или останавливает requestAnimationFrame

    // Запускает таймер
    const startTimer = () => {
      if (intervalRef.current) return;
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        time.current += 10;
      }, 10);
    };

    const stopTimer = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setIsRunning(false);
      }
    };

    const isButtonVotingDisabled = (): boolean => {
      if (game.dayVoting.size === 0 && game.daySecondVoting.size === 0) {
        if (game.prevDayVoting.size > 0) {
          return false;
        }
        if (game.prevDaySecondVoting.size > 0) {
          return false;
        }
      }
      if (game.daySecondVoting.size > 0) {
        return false;
      }
      if (game.dayVoting.size > 0) {
        return false;
      }
      return true;
    };

    const resetTimer = () => {
      stopTimer();
      time.current = 0;
      startTimer();
    };
    useEffect(() => {
      // Запускаем таймер при монтировании компонента
      startTimer();

      // Очищаем таймер при размонтировании
      return () => {
        stopTimer();
      };
    }, []);
    useEffect(() => {
      handleExpandAccardion();
    }, [game]);
    useEffect(() => {
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, []);
    useEffect(() => {
      if (
        game.currentTurn === null &&
        game.dayCounter === 1 &&
        game.currentTime === TimesOfDay.NIGHT
      ) {
        removeFirstState();
        game.processPhase();
        saveGameState(game);
      }
    }, []);
    return (
      <>
        <Navbar
          as={motion.nav}
          className="shadow h-[120px] overflow-hidden"
          animate={{
            background: `linear-gradient(217deg, ${currentStyles.background[0]} 55%, ${currentStyles.background[1]})`,
          }}
          classNames={{
            wrapper:
              'h-[120px] flex flex-row justify-between items-center px-4 gap-0 w-full max-w-[100%] xl:max-w-[1280px] mx-auto',
          }}
        >
          <NavbarContent justify="start" className="w-full">
            <NavbarItem className="w-[120px] relative h-[120px]">
              <TimeOfDay {...currentStyles} />
            </NavbarItem>
            <NavbarItem className="w-full flex flex-col justify-around items-center gap-2">
              <h1 className="font-bold text-2xl font-mono tracking-wider">
                {game.currentTime} {game.dayCounter}
              </h1>
              <div className="flex flex-row gap-2 items-center justify-between w-full">
                <Select
                  aria-label="Вибір дня голосування"
                  className="w-full max-w-[160px] m-auto"
                  selectedKeys={[game.getDayTurnShift().toString() || '']}
                  onSelectionChange={(keys) => {
                    if (Array.from(keys).length === 0) return;
                    game.setDayTurnShift(Array.from(keys)[0] as number);
                  }}
                  selectionMode="single"
                  isDisabled={
                    game.dayVoting.size > 0 ||
                    !(game.getCurrentTurn instanceof Player)
                  }
                >
                  {game.getAllAlivePlayers().map((player) => (
                    <SelectItem
                      key={player.id}
                      textValue={`#${player.id} ${player.nickname}`}
                    >
                      #{player.id} {player.nickname}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            </NavbarItem>
          </NavbarContent>
          <NavbarContent
            justify="center"
            className="flex flex-col justify-around px-2 max-w-[40%]"
          >
            <Card className="bg-transparent shadow-none w-full">
              <CardHeader className="p-0 pt-2 pb-0">
                <h1 className="font-bold text-2xl font-mono tracking-wider mx-auto">
                  {game.getCurrentTurn instanceof Player ? (
                    <>{game.electionDay} </>
                  ) : null}
                  {game.getCurrentTurn instanceof Role ? (
                    <>{game.getCurrentTurn.name}</>
                  ) : game.getCurrentTurn instanceof Player ? (
                    <>#{game.getCurrentTurn.id}</>
                  ) : game.getCurrentTurn === Voting.MIDDLE ? (
                    <>{Voting.MIDDLE}</>
                  ) : null}
                </h1>
              </CardHeader>
              <CardBody className="flex flex-row p-0 py-1 justify-center">
                <ScrollShadow
                  className="flex flex-row gap-2 "
                  orientation="horizontal"
                  size={20}
                  hideScrollBar
                >
                  {Object.entries(game.groupPlayersByFaction()).map(
                    ([faction, players]) => {
                      let colorOfFraction = '';
                      if (faction === Fractions.CIVIL) {
                        colorOfFraction = `border-red-900 shadow-md shadow-red-900/30 bg-red-900/30`;
                      } else if (faction === Fractions.RENEGADE) {
                        colorOfFraction = `border-zinc-500 shadow-md shadow-zinc-500/30 bg-zinc-500/30`;
                      } else if (faction === Fractions.SECT) {
                        colorOfFraction = `border-zinc-500 shadow-md shadow-zinc-500/30 bg-zinc-500/30`;
                      } else if (faction === Fractions.YAKUZA) {
                        colorOfFraction = `border-yellow-900 shadow-md shadow-yellow bg-yellow-900/30`;
                      } else {
                        colorOfFraction = `border-black shadow-md shadow-black bg-black/30`;
                      }
                      return (
                        <div
                          key={faction}
                          className={`flex flex-col gap-1 border-1 ${colorOfFraction} rounded-xl `}
                        >
                          <div
                            className={`flex items-center p-1 pb-0 m-0 gap-1`}
                          >
                            <Chip size="sm" variant="flat" color="secondary">
                              {players.length}
                            </Chip>
                            <h3 className="text-sm font-semibold">{faction}</h3>
                          </div>
                          <div className={`flex gap-1 pt-0 px-1 pb-1`}>
                            {players.map((player) => (
                              <Tooltip
                                key={player.id}
                                content={`#${player.id} ${player.nickname} (${player.parent?.name})`}
                                placement="top"
                                delay={0}
                                closeDelay={0}
                              >
                                <div
                                  className={`size-4 rounded-full flex items-center justify-center text-xs text-white font-semi tracking-wider transition-transform hover:scale-105
                      ${
                        player.status === AliveStatus.DEAD
                          ? 'bg-danger/20 text-danger-foreground border-2 border-danger/50'
                          : 'bg-success/70 text-success-foreground'
                      }`}
                                >
                                  {player.id}
                                </div>
                              </Tooltip>
                            ))}
                          </div>
                        </div>
                      );
                    }
                  )}
                </ScrollShadow>
              </CardBody>
            </Card>
          </NavbarContent>
          <NavbarContent justify="end" className="flex-1">
            <div className="flex flex-row justify-around items-center w-full">
              <ThemeSwitch
                size="sm"
                color="warning"
                isSelected={game.getNegativeRounds()}
                onValueChange={(v) => game.setNegativeRounds(v)}
              />
              <StopwatchDisplay
                time={time}
                isRunning={isRunning}
                onStart={startTimer}
                onStop={stopTimer}
                onReset={resetTimer}
              />
            </div>
          </NavbarContent>
        </Navbar>

        <main className="flex-1 flex flex-row justify-center md:gap-0 lg:gap-4 p-4 pt-0 pb-0">
          <ScrollShadow
            className="w-[35%] max-h-[calc(100vh-200px)] py-4"
            hideScrollBar
          >
            <Accordion
              className="h-full w-full content-start flex-wrap flex-row justify-end align-end"
              selectedKeys={expandedKeys}
              onSelectionChange={setExpandedKeys}
              hideIndicator
              showDivider={false}
              variant="splitted"
              motionProps={{
                variants: {
                  enter: {
                    y: 0,
                    opacity: 1,
                    height: 'auto',
                    overflowY: 'unset',
                    transition: {
                      height: {
                        type: 'spring',
                        stiffness: 500,
                        damping: 30,
                        duration: 1,
                      },
                      opacity: {
                        easings: 'ease',
                        duration: 1,
                      },
                    },
                  },
                  exit: {
                    y: -10,
                    opacity: 0,
                    height: 0,
                    overflowY: 'hidden',
                    transition: {
                      height: {
                        easings: 'ease',
                        duration: 0.25,
                      },
                      opacity: {
                        easings: 'ease',
                        duration: 0.3,
                      },
                    },
                  },
                },
              }}
            >
              {game
                .getAllPlayers()
                .sort(
                  (a, b) =>
                    (a.status === AliveStatus.DEAD ? 1 : 0) -
                    (b.status === AliveStatus.DEAD ? 1 : 0)
                )
                .map((p) => {
                  let shadowClass = '';
                  if (
                    (game.getCurrentTurn instanceof Role &&
                      game.getCurrentTurn.players.has(p)) ||
                    (game.getCurrentTurn instanceof Player &&
                      game.getCurrentTurn === p)
                  ) {
                    shadowClass =
                      p.status === AliveStatus.DEAD
                        ? "shadow-[0_0_4px_4px_theme('colors.red.700/50')]"
                        : "shadow-[0_0_4px_4px_theme('colors.green.700/50')]";
                  }
                  const chipStyle =
                    p.parent?.color === ColorsOfRoles.RED
                      ? 'bg-red-900'
                      : p.parent?.color === ColorsOfRoles.GRAY
                      ? 'bg-gray-800'
                      : p.parent?.name === 'Якудза' ||
                        p.parent?.belongsTo?.name === 'Якудза'
                      ? 'bg-yellow-900'
                      : 'bg-black';

                  return (
                    <AccordionItem
                      key={p.nickname}
                      aria-label={`Player ${p.nickname}`}
                      classNames={{
                        base: `${shadowClass} p-0 w-[332px] h-min`,
                        title: 'p-0',
                        subtitle: 'p-0',
                        trigger: 'p-0 w-full',
                        content: 'p-2 pt-0 m-0',
                        titleWrapper: 'false',
                      }}
                      title={
                        <Card className={`bg-transparent shadow-none`}>
                          <CardHeader className="p-1 pl-3 bg-zinc-800 flex flex-row justify-between items-center">
                            <div className="gap-1 flex flex-row items-center">
                              <span className="font-bold">
                                #{p.id} {p.nickname}
                              </span>
                              <span className="text-sm">{p.name}</span>
                            </div>
                            <div className="gap-1 flex flex-row items-center">
                              <Chip
                                size="sm"
                                variant="bordered"
                                className="font-bold"
                              >
                                {p.votes}
                              </Chip>

                              <div className=" gap-1 flex flex-col items-end px-1">
                                <div className="flex-grow flex flex-row justify-center items-center gap-[2px] p-0">
                                  <PlayerFoulsOrWarnings
                                    fouls={p.warns}
                                    variant="warning"
                                  />
                                </div>
                                <div className="flex-grow flex flex-row justify-center items-center gap-[2px] p-0">
                                  <PlayerFoulsOrWarnings
                                    fouls={p.fouls}
                                    variant="foul"
                                  />
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          <CardBody className="flex flex-col gap-2 p-1 pl-2">
                            <div className="flex flex-row justify-between items-center gap-2">
                              <div className="flex flex-grow flex-col align-center justify-start">
                                <Chip size="md" className={`${chipStyle}`}>
                                  {p.parent?.name}
                                </Chip>
                              </div>

                              <div className="flex flex-row justify-center items-center gap-2">
                                <Chip
                                  size="sm"
                                  classNames={{
                                    base: `${
                                      p.executed
                                        ? 'bg-zinc-600 shadow-zinc-600/50'
                                        : p.status === AliveStatus.ALIVE
                                        ? 'bg-success-300 shadow-success-300/50'
                                        : 'bg-danger shadow-danger/50'
                                    }`,
                                  }}
                                  variant="shadow"
                                >
                                  {p.executed ? `Страчений` : p.status}
                                </Chip>
                                <Dropdown
                                  showArrow
                                  placement="right-start"
                                  backdrop="opaque"
                                >
                                  <DropdownTrigger>
                                    <MyButton
                                      className="p-1 hover:bg-default-100 rounded-full"
                                      onClick={() => {}}
                                      isIconOnly
                                      variant="light"
                                      size="sm"
                                    >
                                      <Icon
                                        icon="lucide:ellipsis-vertical"
                                        width={20}
                                        height={20}
                                      />
                                    </MyButton>
                                  </DropdownTrigger>
                                  <DropdownMenu
                                    variant="shadow"
                                    disabledKeys={[
                                      p.status === AliveStatus.ALIVE
                                        ? 'Revive'
                                        : 'kill',
                                      p.warns === 0 ? 'removeWarning' : '',
                                      p.warns === 3 ? 'giveWarning' : '',
                                      p.fouls === 0 ? 'removeFoul' : '',
                                      p.fouls === 3 ? 'giveFoul' : '',
                                    ]}
                                  >
                                    <DropdownItem
                                      key="player"
                                      isReadOnly
                                      isDisabled
                                      showDivider
                                      className="opacity-100"
                                    >
                                      <h2 className="fond-bold text-lg">
                                        #{p.id} {p.nickname}
                                      </h2>
                                    </DropdownItem>
                                    <DropdownSection
                                      showDivider
                                      title="Дії"
                                      className=""
                                    >
                                      <DropdownItem
                                        key="kill"
                                        startContent={
                                          <Icon
                                            icon="lucide:heart-crack"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.clearEffects();
                                          p.setStatus(AliveStatus.DEAD);
                                          game.appendStats(
                                            `Ведучий вбив гравця #${p.id} ${p.nickname}`
                                          );
                                        }}
                                      >
                                        Вбити
                                      </DropdownItem>
                                      <DropdownItem
                                        key="Revive"
                                        startContent={
                                          <Icon
                                            icon="lucide:heart"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.setStatus(AliveStatus.ALIVE);
                                          game.appendStats(
                                            `Ведучий оживив гравця #${p.id} ${p.nickname}`
                                          );
                                        }}
                                      >
                                        Оживити
                                      </DropdownItem>
                                      <DropdownItem
                                        key="giveWarning"
                                        color="warning"
                                        className="text-warning"
                                        startContent={
                                          <Icon
                                            icon="lucide:circle-alert"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.giveWarn();
                                        }}
                                      >
                                        Дати попередження
                                      </DropdownItem>
                                      <DropdownItem
                                        key="removeWarning"
                                        color="warning"
                                        className="text-warning"
                                        startContent={
                                          <Icon
                                            icon="lucide:circle-alert"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.removeWarn();
                                        }}
                                      >
                                        Прибрати попередження
                                      </DropdownItem>
                                      <DropdownItem
                                        key="giveFoul"
                                        color="danger"
                                        className="text-danger"
                                        startContent={
                                          <Icon
                                            icon="lucide:triangle-alert"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.giveFoul();
                                        }}
                                      >
                                        Дати фол
                                      </DropdownItem>
                                      <DropdownItem
                                        key="removeFoul"
                                        color="danger"
                                        className="text-danger"
                                        startContent={
                                          <Icon
                                            icon="lucide:triangle-alert"
                                            width={20}
                                            height={20}
                                          />
                                        }
                                        onPress={() => {
                                          p.removeFoul();
                                        }}
                                      >
                                        Забрати фол
                                      </DropdownItem>
                                    </DropdownSection>

                                    <DropdownSection
                                      title="Ефекти"
                                      className="max-h-[300px] overflow-y-auto"
                                      style={{
                                        scrollbarWidth: 'thin',
                                        scrollbarColor: '#3f3f46 #18181b',
                                      }}
                                    >
                                      {Array.from(
                                        getEffectsRegistry().entries()
                                      ).map(([key, EffectClass]) => (
                                        <DropdownItem
                                          key={key}
                                          startContent={
                                            <Icon
                                              icon="lucide:plus"
                                              width={20}
                                              height={20}
                                              className="text-warning"
                                            />
                                          }
                                          onPress={() => {
                                            let effect: Effect;
                                            if (EffectClass === Plagued) {
                                              effect = new EffectClass(game);
                                            } else if (
                                              EffectClass === Immunity
                                            ) {
                                              effect = new EffectClass(
                                                game.dayCounter
                                              );
                                            } else {
                                              effect = new EffectClass();
                                            }

                                            p.setEffect(effect);
                                            game.appendStats(
                                              `Ведучий додав ефект - [${effect.name}] у гравця #${p.id} ${p.nickname}`
                                            );
                                            setExpandedKeys(
                                              new Set([p.nickname])
                                            );
                                          }}
                                        >
                                          {(() => {
                                            let effect: Effect;
                                            if (EffectClass === Plagued) {
                                              effect = new EffectClass(game);
                                            } else if (
                                              EffectClass === Immunity
                                            ) {
                                              effect = new EffectClass(
                                                game.dayCounter
                                              );
                                            } else {
                                              effect = new EffectClass();
                                            }
                                            return effect.name;
                                          })()}
                                        </DropdownItem>
                                      ))}
                                    </DropdownSection>
                                  </DropdownMenu>
                                </Dropdown>
                              </div>
                            </div>
                          </CardBody>
                        </Card>
                      }
                    >
                      <div className="flex flex-wrap gap-2 border-t border-divider pt-2">
                        {Array.from(p.attributes).map((a, index) => (
                          <Chip
                            key={index}
                            size="md"
                            variant="shadow"
                            color="secondary"
                            endContent={
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="danger"
                                onPress={() => {
                                  game.appendStats(
                                    `Ведучий видалив ефект - [${a.name}] у гравця #${p.id} ${p.nickname}`
                                  );
                                  a.removeSelf();
                                }}
                              >
                                <Icon icon="lucide:x" width={20} height={20} />
                              </Button>
                            }
                          >
                            {a.name}
                          </Chip>
                        ))}
                      </div>
                    </AccordionItem>
                  );
                })}
            </Accordion>
          </ScrollShadow>

          <div className="flex flex-col justify-between gap-3 w-[30%] py-4 max-h-[calc(100vh-200px)]">
            <div
              className={`flex flex-col justify-start gap-3 ${
                game.getCurrentTurn instanceof Player
                  ? 'h-[60%] flex-1'
                  : 'h-[30%]'
              } `}
            >
              {game.getCurrentTurn instanceof Role ? (
                <Card>
                  <CardBody>{game.getCurrentTurn.description}</CardBody>
                </Card>
              ) : null}
              {(game.getCurrentTurn instanceof Player ||
                game.getCurrentTurn === Voting.MIDDLE) && (
                <Card className="flex-1">
                  <CardHeader>
                    <h1 className="font-bold">{game.electionDay}</h1>
                  </CardHeader>
                  <CardBody className="">
                    <ScrollShadow hideScrollBar className="flex flex-col gap-2">
                      {Array.from(
                        game.electionDay === Voting.FIRST
                          ? game.dayVoting
                          : game.daySecondVoting
                      )
                        .filter(([pId]) => {
                          if (game.getCurrentTurn === Voting.MIDDLE) {
                            return game
                              .getTwoTopVotedPlayers(Voting.FIRST)
                              .some((p) => p.id === pId);
                          }
                          return true;
                        })
                        .sort(
                          ([, votes1], [, votes2]) =>
                            votes2.count - votes1.count
                        ) // Сортировка по убыванию голосов
                        .map(([id, votes]) => {
                          const player = game.getPlayerByid(id);
                          if (player)
                            return (
                              <div key={id} className="flex flex-row gap-2">
                                <Chip
                                  key={id}
                                  size="lg"
                                  variant="bordered"
                                  startContent={
                                    <>
                                      #{id} {player.nickname}
                                    </>
                                  }
                                  endContent={
                                    <>
                                      {Array.from({ length: votes.count }).map(
                                        (_, idx) => (
                                          <Icon
                                            key={idx}
                                            className="text-danger"
                                            icon="lucide:thumbs-down"
                                            width={21}
                                            height={21}
                                          />
                                        )
                                      )}
                                    </>
                                  }
                                ></Chip>
                                {votes.diff !== 0 ? (
                                  <Chip
                                    key={id}
                                    size="lg"
                                    variant="bordered"
                                    startContent={<>Різниця</>}
                                    endContent={
                                      <>
                                        {votes.diff > 0
                                          ? `+${votes.diff}`
                                          : votes.diff}
                                      </>
                                    }
                                  ></Chip>
                                ) : null}
                              </div>
                            );
                          return null;
                        })}
                    </ScrollShadow>
                  </CardBody>
                </Card>
              )}
            </div>
            {!(game.getCurrentTurn instanceof Player) && (
              <div className="flex flex-col justify-around gap-3 items-center">
                {game.getCurrentTurn instanceof Role && (
                  <>
                    {game.getCurrentTurn.actions.map((a) => {
                      const isSelected = selectedAction === a;
                      const someB = isBlockedOrAllDead();
                      const isDisabled =
                        someB === BlockedOrDeadOrSkipInRolesTurn.ALLDEAD ||
                        (game.getCurrentTurn instanceof Patrol &&
                          Array.from(
                            game.getRoleByName(Detective.name).players
                          ).some((p) => p.status === AliveStatus.ALIVE));

                      return (
                        <Button
                          className="max-w-[300px] min-w-[200px]"
                          onPress={() => handleSelectAction(a)}
                          size="lg"
                          isDisabled={isDisabled}
                          key={a.name}
                          color={isSelected ? 'success' : 'default'}
                        >
                          {a.name}
                        </Button>
                      );
                    })}
                  </>
                )}
                {game.getCurrentTurn === Voting.MIDDLE && (
                  <ButtonGroup className="relative bg-default-100 p-1 rounded-full w-min self-center w-full h-[48px]">
                    <div
                      className={`absolute transition-all duration-200 ease-in-out h-[85%] top-[7.5%] w-[48%] rounded-full ${
                        selectedEjection === true
                          ? 'left-[2%] bg-danger-300'
                          : 'left-[50%] bg-warning-300'
                      }`}
                    />
                    <button
                      className={`relative w-full z-10 px-8 py-2 rounded-full transition-colors duration-200 ${
                        selectedEjection === true
                          ? 'text-white'
                          : 'text-default-600'
                      }`}
                      onClick={() => handleClickEjectBoth(true)}
                    >
                      Страти
                    </button>
                    <button
                      className={`relative w-full z-10 px-8 py-2 rounded-full transition-colors duration-200 ${
                        selectedEjection === false
                          ? 'text-white'
                          : 'text-default-600'
                      }`}
                      onClick={() => handleClickEjectBoth(false)}
                    >
                      Не вирішили
                    </button>
                  </ButtonGroup>
                )}
              </div>
            )}
            <div className="flex flex-col justify-end gap-3 h-[40%]">
              <Card className="flex-1">
                <CardHeader className="p-1 pl-3 bg-zinc-800 flex justify-between items-center">
                  <h1 className="font-bold">Лог</h1>
                  <div className="flex gap-2">
                    {(() => {
                      let color;
                      switch (copyState) {
                        case 'copying':
                          color = 'text-warning';
                          break;
                        case 'success':
                          color = 'text-success';
                          break;
                        case 'error':
                          color = 'text-danger';
                          break;
                        default:
                          color = '';
                      }

                      return (
                        <Tooltip content={getCopyTooltipContent()}>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            onPress={handleCopy}
                            className={color}
                          >
                            {getCopyButtonContent()}
                          </Button>
                        </Tooltip>
                      );
                    })()}
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      onPress={onOpen}
                    >
                      <Icon icon="lucide:maximize-2" className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardBody className="p-0">
                  <ColoredStats stats={game.stats} />
                </CardBody>
                <AddGameModal
                  isOpen={isOpenEndGame}
                  onOpenChange={handleOpenChange}
                  onGameAdded={handleGameAdded}
                  onGameEndedWithoutSaving={handleAddGameWithoutSaving}
                  game={game}
                />
                <VotingModal
                  isOpen={isOpenVoting}
                  onOpenChange={handleOpenVoting}
                  game={game}
                />
                <Modal
                  isOpen={isOpen}
                  onOpenChange={onOpenChange}
                  size="4xl"
                  placement="top-center"
                  scrollBehavior="inside"
                >
                  <ModalContent className="overflow-hidden">
                    {() => {
                      const color = (() => {
                        switch (copyState) {
                          case 'copying':
                            return 'text-warning';
                          case 'success':
                            return 'text-success';
                          case 'error':
                            return 'text-danger';
                          default:
                            return '';
                        }
                      })();
                      return (
                        <>
                          <ModalHeader className="py-2 pr-10 bg-zinc-800 flex justify-between items-center">
                            <span>Полный лог</span>
                            <Tooltip content={getCopyTooltipContent()}>
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                onPress={handleCopy}
                                className={color}
                              >
                                {getCopyButtonContent()}
                              </Button>
                            </Tooltip>
                          </ModalHeader>
                          <ModalBody>
                            <ColoredStats stats={game.stats} />
                          </ModalBody>
                        </>
                      );
                    }}
                  </ModalContent>
                </Modal>
              </Card>
            </div>
          </div>
          <ScrollShadow
            className="w-[35%] max-h-[calc(100vh-200px)] py-4 pr-2"
            hideScrollBar
          >
            <div className="grid grid-flow-dense content-center auto-rows-[minmax(0px,60px)] grid-cols-[repeat(auto-fit,minmax(160px,1fr))] h-full gap-2">
              <>
                {game
                  .getAllAlivePlayers()
                  .filter((p) => {
                    if (game.getCurrentTurn instanceof Role) {
                      if (game.getCurrentTurn instanceof Saboteur) {
                        return false;
                      }
                      // if (selectedAction?.prevTarget?.includes(p.id)) {
                      //   return false;
                      // }
                      if (game.getCurrentTurn.players.has(p)) {
                        const alivePlayersInRole = Array.from(
                          game.getCurrentTurn.players
                        ).filter(
                          (player) => player.status === AliveStatus.ALIVE
                        );
                        if (
                          alivePlayersInRole.length === 1 &&
                          !(
                            game.getCurrentTurn instanceof Doctor ||
                            game.getCurrentTurn instanceof Journalist
                          )
                        ) {
                          return false;
                        }
                      }
                      return true;
                    }
                    if (game.getCurrentTurn instanceof Player) {
                      if (game.electionDay === Voting.FIRST) {
                        return !game.skipVoting;
                      }
                      if (game.electionDay === Voting.SECOND) {
                        return game
                          .getTwoTopVotedPlayers(Voting.FIRST)
                          .some((pl) => pl === p);
                      }
                    }
                    return false;
                  })

                  .map((p) => {
                    const isSelected = selectedPlayers.some(
                      (sp) => sp.nickname === p.nickname
                    );
                    const isDisabled =
                      (!selectedAction ||
                        selectedAction?.prevTarget?.includes(p.id)) &&
                      game.getCurrentTurn instanceof Role;
                    let colorOfButton:
                      | 'success'
                      | 'default'
                      | 'primary'
                      | 'secondary'
                      | 'warning'
                      | 'danger'
                      | undefined = 'default';
                    if (isSelected && typeof actionReturnValue === 'boolean') {
                      colorOfButton =
                        actionReturnValue === true ? 'warning' : 'danger';
                    }
                    if (
                      selectedPlayers.length > 0 &&
                      Array.isArray(actionReturnValue) &&
                      actionReturnValue[0] instanceof Player
                    ) {
                      colorOfButton = actionReturnValue.some(
                        (rP) => rP.nickname === p.nickname
                      )
                        ? 'warning'
                        : 'default';
                    }
                    if (
                      isSelected &&
                      typeof actionReturnValue !== 'boolean' &&
                      !actionReturnValue?.some((rP) =>
                        selectedPlayers.some(
                          (sp) => sp.nickname === rP.nickname
                        )
                      )
                    ) {
                      colorOfButton = 'success';
                    }
                    if (selectedAction?.prevTarget?.includes(p.id)) {
                      colorOfButton = 'danger';
                    }
                    return (
                      <Button
                        className={`w-[160px] justify-self-center align-self-center`}
                        key={p.nickname}
                        color={colorOfButton}
                        size="lg"
                        onPress={() => {
                          handleSelectPlayer(p);
                        }}
                        isDisabled={isDisabled}
                        endContent={
                          typeof actionReturnValue === 'boolean' &&
                          isSelected ? (
                            <Icon
                              icon={
                                actionReturnValue === true
                                  ? 'lucide:thumbs-up'
                                  : 'lucide:thumbs-down'
                              }
                              width={22}
                              height={22}
                            />
                          ) : null
                        }
                      >
                        {selectedAction?.prevTarget?.includes(p.id)
                          ? 'ППР: '
                          : ''}
                        #{p.id} {p.nickname}
                      </Button>
                    );
                  })}
              </>
            </div>
          </ScrollShadow>
        </main>
        <footer className="sticky bottom-0 w-full bg-zinc-900 backdrop-blur-md z-20">
          <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
            <div className="flex items-center justify-between w-[30%] gap-4">
              <Button
                color="danger"
                size="lg"
                variant="shadow"
                onPress={() => {
                  setIsOpenEndGame(true);
                }}
              >
                Фінал
              </Button>
              <Button
                color={expandedKeys === 'all' ? 'success' : 'primary'}
                size="lg"
                variant="shadow"
                onPress={() => {
                  if (expandedKeys === 'all') {
                    handleExpandAccardion();
                  } else {
                    setExpandedKeys('all');
                  }
                }}
              >
                Розсунути ноги
              </Button>
            </div>

            <div className="flex items-center gap-4 justify-center w-[40%]">
              {(() => {
                const isBlocked = isBlockedOrAllDead();
                let textofButton = 'Підтвердити';
                let colorOfButton:
                  | 'success'
                  | 'default'
                  | 'primary'
                  | 'secondary'
                  | 'warning'
                  | 'danger'
                  | undefined = 'success';
                if (
                  game.getCurrentTurn instanceof Role &&
                  isBlocked !== BlockedOrDeadOrSkipInRolesTurn.ALLDEAD
                ) {
                  if (
                    isBlocked === BlockedOrDeadOrSkipInRolesTurn.ROLEBLOCKED ||
                    isBlocked ===
                      BlockedOrDeadOrSkipInRolesTurn.ROLEILLUSIONED ||
                    selectedAction === null
                  ) {
                    colorOfButton = 'warning';
                  }
                  if (selectedAction === null) {
                    textofButton = `Не діяти`;
                  }
                  if (
                    isBlocked === BlockedOrDeadOrSkipInRolesTurn.ROLEBLOCKED &&
                    selectedAction !== null
                  ) {
                    textofButton += ` (Заблоковано)`;
                  }
                  if (
                    isBlocked ===
                      BlockedOrDeadOrSkipInRolesTurn.ROLEILLUSIONED &&
                    selectedAction !== null
                  ) {
                    textofButton += ` (Гравець поза грою)`;
                  }
                }
                if (
                  game.getCurrentTurn instanceof Player &&
                  selectedPlayers.length === 0
                ) {
                  colorOfButton = 'warning';
                  textofButton =
                    isBlocked === BlockedOrDeadOrSkipInRolesTurn.PLAYERBLOCKED
                      ? `Не діяти (Заглушено)`
                      : game.electionDay === Voting.FIRST &&
                        game.skipVoting === true
                      ? `Голосування скасовано`
                      : game.electionDay === Voting.FIRST
                      ? 'Голосувати у собі'
                      : 'Не голосувати';
                }

                return (
                  <Button
                    color={colorOfButton}
                    variant="shadow"
                    size="lg"
                    startContent={
                      <Icon icon="lucide:check" width={20} height={20} />
                    }
                    onPress={() => {
                      handleAction();
                      game.processPhase();
                      saveGameState(game);
                      handleExpandAccardion();
                      resetTimer();
                    }}
                    isDisabled={
                      !!selectedAction &&
                      selectedPlayers.length < selectedAction.targetLimit
                    }
                  >
                    {textofButton}
                  </Button>
                );
              })()}
            </div>
            <div className="flex gap-3 w-[30%] justify-between w-[30%] gap-4">
              <Button
                color="primary"
                size="lg"
                variant="shadow"
                onPress={() => {
                  setIsisOpenVoting(true);
                }}
                isDisabled={isButtonVotingDisabled()}
              >
                Голосування
              </Button>
              <Button
                color="warning"
                variant="shadow"
                size="lg"
                isDisabled={getLengthOfStates() < 2}
                onPress={() => {
                  setSelectedPlayers([]);
                  setSelectedAction(null);
                  setActionReturnValue(null);
                  resetTimer();
                  undoGameState();
                }}
                startContent={
                  <Icon icon="lucide:corner-down-left" width={20} height={20} />
                }
              >
                Cкасувати
              </Button>
            </div>
          </div>
        </footer>
      </>
    );
  }
);
export default Game;
