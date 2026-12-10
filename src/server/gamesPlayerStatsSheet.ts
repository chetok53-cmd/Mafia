/* eslint-disable no-continue */
/* eslint-disable no-plusplus */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-syntax */

import { ss } from './sheets';
import { getPlayers, updatePlayer, addPlayer, Player } from './playerSheet';

const PLAYER_GAMES_SUMMARY_SHEET = 'GameDetails';

export interface GameWithPlayers {
  date: string;
  gameNumber: number;
  winningFaction: string;
  players: Array<{
    name: string;
    nickname: string;
    role: string;
    fouls: number;
    losingPoints: number;
    alivePoints: number;
    winPoints: number;
    hostPoints: number;
    bestPlayerPoints: number;
    guessPoints: number;
    totalPoints: number;
  }>;
  stats: string;
}
type GamePlayer = {
  name: string;
  nickname: string;
  role: string;
  fouls: number;
  losingPoints: number;
  alivePoints: number;
  winPoints: number;
  hostPoints: number;
  bestPlayerPoints: number;
  guessPoints: number;
  totalPoints: number;
};
type PlayerStatsDelta = Partial<
  Pick<
    Player,
    | 'gamesPlayed'
    | 'fouls'
    | 'losingPoints'
    | 'alivePoints'
    | 'winPoints'
    | 'hostPoints'
    | 'bestPlayerPoints'
    | 'guessPoints'
    | 'totalPoints'
  >
> & { nickname: string };

function buildRichText(
  log: string
): GoogleAppsScript.Spreadsheet.RichTextValue {
  const plain = log.replace(/\[\/?color(?::[a-z]+)?\]/g, '');
  const builder = SpreadsheetApp.newRichTextValue().setText(plain);
  builder.setTextStyle(
    0,
    plain.length,
    SpreadsheetApp.newTextStyle().setForegroundColor('black').build()
  );
  const regex = /\[color:(yellow|red|green)\](.*?)\[\/color\]/g;
  let match: RegExpExecArray | null;
  let idx = 0;
  // eslint-disable-next-line no-cond-assign
  while ((match = regex.exec(log)) !== null) {
    const color = match[1];
    const text = match[2];
    const start = plain.indexOf(text, idx);
    const end = start + text.length;
    idx = end;
    const hex =
      color === 'red' ? '#b91c1c' : color === 'green' ? '#16a34a' : '#ca8a04';
    builder.setTextStyle(
      start,
      end,
      SpreadsheetApp.newTextStyle().setForegroundColor(hex).build()
    );
  }
  return builder.build();
}

function extractLog(rich: GoogleAppsScript.Spreadsheet.RichTextValue): string {
  return rich
    .getRuns()
    .map((run) => {
      const c = run.getTextStyle().getForegroundColor();
      const t = run.getText();
      const tag =
        c === '#b91c1c'
          ? 'red'
          : c === '#16a34a'
          ? 'green'
          : c === '#ca8a04'
          ? 'yellow'
          : '';
      return tag ? `[color:${tag}]${t}[/color]` : t;
    })
    .join('');
}

function getGameDetailsSheet(): GoogleAppsScript.Spreadsheet.Sheet {
  if (!ss) throw new Error('SS not initialized');
  const sh =
    ss.getSheetByName(PLAYER_GAMES_SUMMARY_SHEET) ||
    ss.insertSheet(PLAYER_GAMES_SUMMARY_SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow([
      'Дата',
      '№ партії',
      'Переможна фракція',
      "Ім'я",
      'Нікнейм',
      'Роль',
      'Фоли',
      'Бали за програш',
      'Бали за виживання',
      'Бали за виграш',
      'Бали від ведучого',
      'Бали за кращого',
      'Бали за вгадування',
      'Загальні бали',
      'Логи',
    ]);
    sh.setFrozenColumns(3);
  }
  return sh;
}

function updatePlayerStats(delta: PlayerStatsDelta): void {
  const { nickname, ...fields } = delta;
  const players = getPlayers();
  const existing = players.find((p) => p.nickname === nickname);
  if (existing) {
    const updated: Partial<Player> = {};
    // eslint-disable-next-line guard-for-in
    for (const key in fields) {
      const val = fields[key as keyof typeof fields] as number;
      const prev = (existing[key as keyof Player] ?? 0) as number;
      // @ts-expect-error: numeric delta assign
      updated[key as keyof Player] = prev + val;
    }
    updatePlayer(nickname, updated as Player);
  } else {
    const newP: Player = {
      name: '',
      nickname,
      gamesPlayed: 0,
      fouls: 0,
      losingPoints: 0,
      alivePoints: 0,
      winPoints: 0,
      hostPoints: 0,
      bestPlayerPoints: 0,
      guessPoints: 0,
      totalPoints: 0,
      ...fields,
    };
    addPlayer(newP);
  }
}

function calculateTotalPoints(p: GameWithPlayers['players'][number]): number {
  if (p.fouls >= 3) return -5;
  return (
    p.losingPoints +
    p.alivePoints +
    p.winPoints +
    p.hostPoints +
    p.bestPlayerPoints +
    p.guessPoints
  );
}

export function getAllGamesWithPlayers(): GameWithPlayers[] {
  const sh = getGameDetailsSheet();
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];

  const rich = sh.getDataRange().getRichTextValues();
  const raw = sh.getDataRange().getValues();
  const mergedRanges = sh.getRange(2, 1, lastRow - 1).getMergedRanges();
  if (raw.length <= 1 || mergedRanges.length === 0) return [];

  const out: GameWithPlayers[] = [];

  for (const range of mergedRanges) {
    const startRow = range.getRow() - 1;
    const height = range.getNumRows();
    const row = raw[startRow];

    const date = sh
      .getRange(startRow + 1, 1)
      .getDisplayValue()
      .trim();
    const gameNumber = Number(row[1]);
    const winningFaction = String(row[2]).trim();

    const players: GamePlayer[] = [];

    for (let j = 0; j < height; j++) {
      const r = raw[startRow + j];
      if (!r || r.length < 14) continue;

      // ✅ Пропускаем пустые строки (где нет nickname)
      if (!r[4] || String(r[4]).trim() === '') continue;

      players.push({
        name: String(r[3]).trim(),
        nickname: String(r[4]).trim(),
        role: String(r[5]).trim(),
        fouls: Number(r[6]) || 0,
        losingPoints: Number(r[7]) || 0,
        alivePoints: Number(r[8]) || 0,
        winPoints: Number(r[9]) || 0,
        hostPoints: Number(r[10]) || 0,
        bestPlayerPoints: Number(r[11]) || 0,
        guessPoints: Number(r[12]) || 0,
        totalPoints: Number(r[13]) || 0,
      });
    }

    const stats = extractLog(rich[startRow][14]);
    out.push({ date, gameNumber, winningFaction, players, stats });
  }

  return out;
}

export function addGameWithPlayers(
  record: Omit<GameWithPlayers, 'date' | 'gameNumber'>
): void {
  const sh = getGameDetailsSheet();
  const today = new Date().toISOString().slice(0, 10);

  // Получаем все игры с проверкой
  const games = getAllGamesWithPlayers();
  if (!Array.isArray(games))
    throw new Error('getAllGamesWithPlayers вернул не массив');

  // Фильтруем игры по дате сегодня и определяем максимальный номер
  const todayGames = games.filter((g) => g.date === today);
  const maxTodayNumber = todayGames.reduce(
    (max, g) => Math.max(max, g.gameNumber),
    0
  );
  const num = maxTodayNumber + 1;

  const logLines = record.stats.split('\n').length;
  const playersCount = record.players.length;

  const rows = Math.max(playersCount, logLines);
  if (rows < 1)
    throw new Error('Диапазон должен содержать как минимум одну строку.');

  const headerRows = 1;
  const start = headerRows + 1;

  // Вставляем нужное количество строк сразу
  sh.insertRowsAfter(headerRows, rows);

  // Размераем объединённые ячейки только один раз на все нужные столбцы
  [1, 2, 3, 15].forEach((col) => {
    const range = sh.getRange(start, col, rows);
    range.getMergedRanges().forEach((m) => m.breakApart());
  });

  // Записываем дату, номер и выигравшую сторону с объединением
  [
    { col: 1, val: today },
    { col: 2, val: num },
    { col: 3, val: record.winningFaction },
  ].forEach(({ col, val }) => {
    sh.getRange(start, col, rows)
      .merge()
      .setValue(val)
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
  });

  // Подготавливаем массивы для записи всех игроков за один вызов
  const playerValues = [];
  const totalPointsValues = [];

  for (let i = 0; i < rows; i++) {
    if (i < playersCount) {
      const p = record.players[i];
      const total = calculateTotalPoints(p);

      playerValues.push([
        p.name,
        p.nickname,
        p.role,
        p.fouls,
        p.losingPoints,
        p.alivePoints,
        p.winPoints,
        p.hostPoints,
        p.bestPlayerPoints,
        p.guessPoints,
      ]);
      totalPointsValues.push([total]);

      // Обновляем статистику игрока
      updatePlayerStats({
        nickname: p.nickname,
        gamesPlayed: 1,
        fouls: p.fouls,
        losingPoints: p.fouls >= 3 ? 0 : p.losingPoints,
        alivePoints: p.fouls >= 3 ? 0 : p.alivePoints,
        winPoints: p.fouls >= 3 ? 0 : p.winPoints,
        hostPoints: p.fouls >= 3 ? 0 : p.hostPoints,
        bestPlayerPoints: p.fouls >= 3 ? 0 : p.bestPlayerPoints,
        guessPoints: p.fouls >= 3 ? 0 : p.guessPoints,
        totalPoints: total,
      });
    } else {
      // Пустые строки
      playerValues.push(new Array(10).fill(''));
      totalPointsValues.push(['']);
    }
  }

  // Записываем игроков и их баллы одной операцией
  sh.getRange(start, 4, rows, 10).setValues(playerValues);
  sh.getRange(start, 14, rows, 1).setValues(totalPointsValues);

  // Обрабатываем блок с логом
  const lastCol = sh.getMaxColumns();
  const logsRange = sh.getRange(start, 15, rows, lastCol - 14);
  logsRange.getMergedRanges().forEach((m) => m.breakApart());
  logsRange.merge().setVerticalAlignment('top').setWrap(true);
  sh.getRange(start, 15).setRichTextValue(buildRichText(record.stats));

  // Автоматическая подгонка высоты строк
  sh.autoResizeRows(start, rows);
}

export function deleteGameWithPlayers(date: string, gameNumber: number): void {
  const sh = getGameDetailsSheet();
  const vals = sh.getDataRange().getValues();

  // Ожидаем дату в формате 'YYYY-MM-DD'
  const dateStr = date.trim();

  for (let r = 1; r < vals.length; r++) {
    const rowDate = vals[r][0];

    // Приводим дату из ячейки к строке в формате 'YYYY-MM-DD'
    let rowDateStr: string;
    if (rowDate instanceof Date) {
      rowDateStr = rowDate.toISOString().slice(0, 10);
    } else {
      rowDateStr = String(rowDate).trim();
    }

    const rowGameNumber = Number(vals[r][1]);

    if (rowDateStr === dateStr && rowGameNumber === gameNumber) {
      const range = sh.getRange(r + 1, 1); // строки 1-базовые
      let height = 1;

      if (range.isPartOfMerge()) {
        const mergedRange = range.getMergedRanges()[0];
        height = mergedRange.getNumRows();
      }

      // Обновляем статистику игроков
      const games = getAllGamesWithPlayers();
      const g = games.find(
        (x) => x.date === dateStr && x.gameNumber === gameNumber
      );
      if (!g) throw new Error(`Game ${dateStr} #${gameNumber} not found`);

      g.players.forEach((p) =>
        updatePlayerStats({
          nickname: p.nickname,
          gamesPlayed: -1,
          fouls: -p.fouls,
          losingPoints: -(p.fouls >= 3 ? 0 : p.losingPoints),
          alivePoints: -(p.fouls >= 3 ? 0 : p.alivePoints),
          winPoints: -(p.fouls >= 3 ? 0 : p.winPoints),
          hostPoints: -(p.fouls >= 3 ? 0 : p.hostPoints),
          bestPlayerPoints: -(p.fouls >= 3 ? 0 : p.bestPlayerPoints),
          guessPoints: -(p.fouls >= 3 ? 0 : p.guessPoints),
          totalPoints: -p.totalPoints,
        })
      );

      sh.deleteRows(r + 1, height);
      return;
    }
  }

  throw new Error(`Game ${dateStr} #${gameNumber} not found in sheet`);
}

export function updateGameWithPlayers(rec: GameWithPlayers): GameWithPlayers {
  const sh = getGameDetailsSheet();
  const vals = sh.getDataRange().getValues();

  // Функция для сравнения статистики игроков — вынесена наружу
  function isPlayerStatsEqual(p1: GamePlayer, p2: GamePlayer): boolean {
    return (
      p1.fouls === p2.fouls &&
      p1.losingPoints === p2.losingPoints &&
      p1.alivePoints === p2.alivePoints &&
      p1.winPoints === p2.winPoints &&
      p1.hostPoints === p2.hostPoints &&
      p1.bestPlayerPoints === p2.bestPlayerPoints &&
      p1.guessPoints === p2.guessPoints &&
      p1.totalPoints === p2.totalPoints &&
      p1.role === p2.role
    );
  }

  const dateStr = rec.date.trim();
  const { gameNumber } = rec;

  for (let r = 1; r < vals.length; r++) {
    const rowDate = vals[r][0];

    let rowDateStr: string;
    if (rowDate instanceof Date) {
      rowDateStr = rowDate.toISOString().slice(0, 10);
    } else {
      rowDateStr = String(rowDate).trim();
    }

    const rowGameNumber = Number(vals[r][1]);

    if (rowDateStr === dateStr && rowGameNumber === gameNumber) {
      const firstCell = sh.getRange(r + 1, 1);
      let height = 1;

      if (firstCell.isPartOfMerge()) {
        const mergedRanges = firstCell.getMergedRanges();
        if (mergedRanges.length > 0) {
          height = mergedRanges[0].getNumRows();
        }
      }

      const games = getAllGamesWithPlayers();
      const oldGame = games.find(
        (x) => x.date === dateStr && x.gameNumber === gameNumber
      );
      if (!oldGame) throw new Error(`Game ${dateStr} #${gameNumber} not found`);

      const oldPlayersMap = new Map(
        oldGame.players.map((p) => [p.nickname, p])
      );
      const newPlayersMap = new Map(rec.players.map((p) => [p.nickname, p]));

      // Обновляем статистику изменённых игроков
      for (const [nickname, newP] of newPlayersMap) {
        if (oldPlayersMap.has(nickname)) {
          const oldP = oldPlayersMap.get(nickname)!;
          if (!isPlayerStatsEqual(oldP, newP)) {
            // Отнимаем старую статистику
            updatePlayerStats({
              nickname,
              gamesPlayed: -1,
              fouls: -oldP.fouls,
              losingPoints: -oldP.losingPoints,
              alivePoints: -oldP.alivePoints,
              winPoints: -oldP.winPoints,
              hostPoints: -oldP.hostPoints,
              bestPlayerPoints: -oldP.bestPlayerPoints,
              guessPoints: -oldP.guessPoints,
              totalPoints: -oldP.totalPoints,
            });
            // Добавляем новую статистику
            updatePlayerStats({
              nickname,
              gamesPlayed: 1,
              fouls: newP.fouls,
              losingPoints: newP.fouls >= 3 ? 0 : newP.losingPoints,
              alivePoints: newP.fouls >= 3 ? 0 : newP.alivePoints,
              winPoints: newP.fouls >= 3 ? 0 : newP.winPoints,
              hostPoints: newP.fouls >= 3 ? 0 : newP.hostPoints,
              bestPlayerPoints: newP.fouls >= 3 ? 0 : newP.bestPlayerPoints,
              guessPoints: newP.fouls >= 3 ? 0 : newP.guessPoints,
              totalPoints: calculateTotalPoints(newP),
            });
          }
        }
      }

      // Обновляем блок игры в таблице
      sh.getRange(r + 1, 1, height, vals[0].length).clearContent();

      const rowsNeeded = Math.max(
        rec.players.length,
        rec.stats.split('\n').length
      );

      if (rowsNeeded > height) {
        sh.insertRowsAfter(r + height, rowsNeeded - height);
      } else if (rowsNeeded < height) {
        sh.deleteRows(r + rowsNeeded + 1, height - rowsNeeded);
      }

      const startRow = r + 1;

      // Разбиваем объединения в столбцах 1-3
      [1, 2, 3].forEach((col) => {
        const colRange = sh.getRange(startRow, col, rowsNeeded);
        colRange.getMergedRanges().forEach((mr) => mr.breakApart());
      });

      // Объединяем и заполняем дату, номер игры, победившую фракцию
      [
        { col: 1, val: dateStr },
        { col: 2, val: gameNumber },
        { col: 3, val: rec.winningFaction },
      ].forEach(({ col, val }) => {
        sh.getRange(startRow, col, rowsNeeded)
          .merge()
          .setValue(val)
          .setHorizontalAlignment('center')
          .setVerticalAlignment('middle');
      });

      // Заполняем данные игроков
      for (let i = 0; i < rowsNeeded; i++) {
        if (i < rec.players.length) {
          const p = rec.players[i];
          sh.getRange(startRow + i, 4, 1, 10).setValues([
            [
              p.name,
              p.nickname,
              p.role,
              p.fouls,
              p.fouls >= 3 ? 0 : p.losingPoints,
              p.fouls >= 3 ? 0 : p.alivePoints,
              p.fouls >= 3 ? 0 : p.winPoints,
              p.fouls >= 3 ? 0 : p.hostPoints,
              p.fouls >= 3 ? 0 : p.bestPlayerPoints,
              p.fouls >= 3 ? 0 : p.guessPoints,
            ],
          ]);
          sh.getRange(startRow + i, 14).setValue(calculateTotalPoints(p));
        } else {
          sh.getRange(startRow + i, 4, 1, 11).clearContent();
        }
      }

      // Обновляем лог
      const lastCol = sh.getMaxColumns();
      const logsRange = sh.getRange(startRow, 15, rowsNeeded, lastCol - 14);
      logsRange.getMergedRanges().forEach((mr) => mr.breakApart());
      logsRange.merge().setVerticalAlignment('top').setWrap(true);
      sh.getRange(startRow, 15).setRichTextValue(buildRichText(rec.stats));

      sh.autoResizeRows(startRow, rowsNeeded);

      return getAllGamesWithPlayers().find(
        (x) => x.date === dateStr && x.gameNumber === gameNumber
      )!;
    }
  }

  throw new Error(`Game ${dateStr} #${gameNumber} not found in sheet`);
}

export function getGamesByDate(date: string): GameWithPlayers[] {
  return getAllGamesWithPlayers().filter((g) => g.date === date);
}

export function getDatesWithGames(): string[] {
  return Array.from(
    new Set(getAllGamesWithPlayers().map((g) => g.date))
  ).sort();
}
export interface GameMetaData {
  gameNumber: number;
  winningFaction: string;
}
export interface DateWithGamesMetadata {
  date: string;
  gamesMeta: GameMetaData[];
}
export function getDatesWithGamesMetadata(): DateWithGamesMetadata[] {
  const games = getAllGamesWithPlayers();
  const datesMap: Record<string, GameMetaData[]> = {};

  for (const game of games) {
    if (!datesMap[game.date]) {
      datesMap[game.date] = [];
    }
    datesMap[game.date].push({
      gameNumber: game.gameNumber,
      winningFaction: game.winningFaction,
    });
  }

  return Object.entries(datesMap).map(([date, gamesMeta]) => ({
    date,
    gamesMeta,
  }));
}

export function getGameWithPlayers(
  date: string,
  gameNumber: number
): GameWithPlayers | undefined {
  const games = getAllGamesWithPlayers();
  return games.find((g) => g.date === date && g.gameNumber === gameNumber);
}

export function getLatestGame(): GameWithPlayers | undefined {
  const allGames = getAllGamesWithPlayers();
  if (allGames.length === 0) return undefined;
  allGames.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.gameNumber - b.gameNumber;
  });
  return allGames[allGames.length - 1];
}

export function testGetAllGamesWithPlayers(): void {
  const allGames = getAllGamesWithPlayers();

  if (!allGames.length) {
    Logger.log('Нет игр!');
    return;
  }

  Logger.log(`Найдено ${allGames.length} игр:`);
  allGames.forEach((game) => {
    Logger.log(`Игра ${game.date} #${game.gameNumber}`);
    Logger.log(`Победила фракция: ${game.winningFaction}`);
    Logger.log(`Игроков: ${game.players.length}`);
    game.players.forEach((p, idx) => {
      Logger.log(
        `  ${idx + 1}. ${p.name} (${p.nickname}) - ${p.role}, Total: ${
          p.totalPoints
        }`
      );
    });
    Logger.log(`Логи:\n${game.stats}`);
    Logger.log('-------------------------');
  });
}

export function testGamesByDate(): void {
  const date = '2025-07-25'; // Подставь нужную дату
  const games = getGamesByDate(date);
  Logger.log(`На дату ${date} найдено ${games.length} игр`);
  games.forEach((g) =>
    Logger.log(`Game #${g.gameNumber}: ${g.winningFaction}`)
  );
}

export function testGetDatesWithGames(): void {
  const dates = getDatesWithGames();
  Logger.log(`Доступные даты: ${dates.join(', ')}`);
}

export function testGetLatestGame(): void {
  const latest = getLatestGame();
  if (!latest) {
    Logger.log('Нет игр!');
    return;
  }
  Logger.log(
    `Последняя игра: ${latest.date} #${latest.gameNumber}, Победила: ${latest.winningFaction}`
  );
}
