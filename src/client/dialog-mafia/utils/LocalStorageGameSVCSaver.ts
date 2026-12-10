import superjson from 'superjson';
import GameSVC from '../data/GameSVC';
import { getRoleRegistry } from '../data/roles/_RegistryRoles';
import Player from '../data/player';

const STORAGE_KEY = 'gameStates';

interface SavedGameState {
  id: string;
  state: GameSVC; // Здесь можно указать тип GameSVC, если он сериализуем
  timestamp: number;
}

function restoreGameSVC(game: GameSVC): GameSVC {
  const roleRegistry = getRoleRegistry();
  game.roles.forEach((r, _, rs) => {
    r.setParent(game);
    const registryRole = roleRegistry.get(r.name);
    const depRole = rs.find(
      (rss) => rss.name === registryRole?.rolexmpl.belongsTo?.name
    );
    r.actions.forEach((a) => {
      a.setParent(r);
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const effectMapping = new Map<string, any[]>();
    const votesMapping = new Map<string, number>();
    const tempPlrs: Player[] = [];
    [...r.players].forEach((p) => {
      if (p == null) {
        r.players.delete(p);
      } else {
        votesMapping.set(p.nickname, p.votes);
        [...p.attributes].forEach((a) => {
          const effects = effectMapping.get(p.nickname) || [];
          effects.push(a);
          a.setParent(p);
          effectMapping.set(p.nickname, effects);
        });
      }
    });
    if (depRole) {
      r.setBelongsto(depRole);
      [...r.belongsTo!.players].forEach((p) => {
        if (p == null) {
          r.belongsTo!.players.delete(p);
        }
      });
      r.belongsTo!.players.forEach((p) => {
        if (
          p.parent?.name === r.name ||
          [...r.players].some((ep) => ep.nickname === p.nickname)
        ) {
          [...p.attributes].forEach((a) => a.setParent(p));
          tempPlrs.push(p);
        }
      });
      tempPlrs.forEach((tmp) => {
        const playersTodelete = [...r.belongsTo!.players].filter(
          (oldP) => oldP.nickname === tmp.nickname
        );
        if (playersTodelete.length > 0) {
          playersTodelete.forEach((pls) => r.belongsTo!.removePlayer(pls));
        }
      });
    }
    r.players.forEach((p) => {
      if (p.parent == null) {
        tempPlrs.push(p);
      }
    });
    tempPlrs.forEach((p) => {
      const exist = [...r.players].find((ep) => ep.nickname === p.nickname);
      if (exist) {
        r.removePlayer(exist);
      }
      const effects = effectMapping.get(p.nickname);
      if (effects) {
        effects.forEach((e) => e.setParent(p));
        // eslint-disable-next-line no-param-reassign
        p.attributes = new Set(effects);
      }
      const votes = votesMapping.get(p.nickname);
      if (votes !== undefined) {
        p.setVotes(votes);
      }
      r.addPlayerWithoutSettingEffects(p);
    });
  });
  game.setSortedNightRoles();

  return game;
}

function restoreStates(states: SavedGameState[]): SavedGameState[] {
  return states.map((s) => ({
    ...s,
    state: restoreGameSVC(s.state),
  }));
}
/**
 * Загружает сохранённые состояния из localStorage.
 */
function loadSavedStates(): SavedGameState[] {
  const json = localStorage.getItem(STORAGE_KEY);
  if (!json) return [];
  try {
    const states = superjson.parse<
      {
        id: string;
        state: GameSVC; // Здесь можно указать тип GameSVC, если он сериализуем
        timestamp: number;
      }[]
    >(json);
    return Array.isArray(states) ? restoreStates(states) : [];
  } catch (error) {
    return [];
  }
}

function loadSavedStatesWithoutParsing(): SavedGameState[] {
  const json = localStorage.getItem(STORAGE_KEY);
  if (!json) return [];
  try {
    const states = superjson.parse<
      {
        id: string;
        state: GameSVC; // Здесь можно указать тип GameSVC, если он сериализуем
        timestamp: number;
      }[]
    >(json);
    return Array.isArray(states) ? states : [];
  } catch (error) {
    return [];
  }
}

/**
 * Сохраняет массив состояний в localStorage.
 */
function saveStatesToLocalStorage(states: SavedGameState[]): void {
  localStorage.setItem(STORAGE_KEY, superjson.stringify(states));
}

/**
 * Сохраняет текущее состояние игры (GameSVC) в localStorage.
 * Если сохранений становится больше 300, удаляются самые старые.
 */
export function saveGameState(game: GameSVC): void {
  const states = loadSavedStates();

  const newState: SavedGameState = {
    id: Date.now().toString(), // можно использовать другой генератор id
    state: game,
    timestamp: Date.now(),
  };

  states.push(newState);

  // Если количество сохранённых состояний больше 300,
  // сортируем по timestamp и удаляем старейшие
  if (states.length > 50) {
    states.sort((a, b) => a.timestamp - b.timestamp);
    while (states.length > 50) {
      states.shift(); // удаляет первый (самый старый)
    }
  }

  saveStatesToLocalStorage(states);
}

/**
 * Возвращает последнее сохранённое состояние игры.
 * @returns Состояние игры или null, если сохранений нет.
 */
export function getLatestGameState(): GameSVC | null {
  const states = loadSavedStatesWithoutParsing();
  if (states.length === 0) return null;
  // Находим состояние с максимальной меткой времени
  const latest = states.reduce((prev, curr) =>
    curr.timestamp > prev.timestamp ? curr : prev
  );
  return restoreGameSVC(latest.state);
}

/**
 * Возвращает состояние игры по заданному id.
 * @param id Идентификатор сохранённого состояния.
 * @returns Состояние игры или null, если не найдено.
 */
export function getGameStateById(id: string): GameSVC | null {
  const states = loadSavedStatesWithoutParsing();
  const found = states.find((s) => s.id === id);
  return found ? restoreGameSVC(found.state) : null;
}
/**
 * Откатывает состояние игры на шаг назад (undo).
 * Удаляет последний сохранённый state и возвращает предыдущий.
 * Если сохранений меньше двух, просто очищает localStorage.
 * @returns Предыдущее состояние игры или null, если откат невозможен.
 */
export function undoGameState(): GameSVC | null {
  const states = loadSavedStates();
  if (states.length < 2) {
    return states[0].state;
  }

  // Удаляем последний state
  states.pop();

  // Берём предпоследний как новый актуальный state
  const newLatest = states[states.length - 1];
  // Сохраняем обновлённый список в localStorage
  saveStatesToLocalStorage(states);

  return newLatest.state;
}

export function getLengthOfStates(): number {
  return loadSavedStates().length;
}

export function clearLSGameState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function removeLatestState() {
  const states = loadSavedStates();
  if (states.length === 0) return;
  states.pop();
  saveStatesToLocalStorage(states);
}
export function removeFirstState() {
  const states = loadSavedStates();
  if (states.length === 0) return;
  states.shift();
  saveStatesToLocalStorage(states);
}
