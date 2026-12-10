import { ss } from './sheets';

const PLAYERS_SHEET_NAME = 'Players';
/**
 * Возвращает лист "Players". Если лист не существует, создаёт его и записывает заголовки.
 */
const getPlayersSheet = (): GoogleAppsScript.Spreadsheet.Sheet => {
  if (!ss) {
    throw new Error('Спрощенийшлях не ініціалізований. Викличте initSS.');
  }
  let sheet = ss.getSheetByName(PLAYERS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(PLAYERS_SHEET_NAME);
    // Заголовки столбцов
    const headers = [
      "Ім'я",
      'Нікнейм',
      'Ігри',
      'Фоли',
      'Бали за програш',
      'Бали за виживання',
      'Бали за виграш',
      'Бали від ведучого',
      'Бали за кращого',
      'Бали за вгадування',
      'Загальні бали',
    ];
    sheet.appendRow(headers);
  }
  return sheet;
};

/**
 * Интерфейс игрока
 */
export interface Player {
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

/**
 * Возвращает массив игроков, считанных из листа "Players".
 */
export const getPlayers = (): Player[] => {
  const sheet = getPlayersSheet();
  const data = sheet.getDataRange().getValues();
  // Первая строка – заголовки, поэтому берем данные со второй строки
  return data.slice(1).map((row) => ({
    name: row[0] as string,
    nickname: row[1] as string,
    gamesPlayed: Number(row[2]),
    fouls: Number(row[3]),
    losingPoints: Number(row[4]),
    alivePoints: Number(row[5]),
    winPoints: Number(row[6]),
    hostPoints: Number(row[7]),
    bestPlayerPoints: Number(row[8]),
    guessPoints: Number(row[9]),
    totalPoints: Number(row[10]),
  }));
};

/**
 * Добавляет нового игрока в лист "Players" и возвращает обновлённый список игроков.
 */
export const addPlayer = (player: Player): Player[] => {
  const sheet = getPlayersSheet();
  sheet.appendRow([
    player.name,
    player.nickname,
    player.gamesPlayed,
    player.fouls,
    player.losingPoints,
    player.alivePoints,
    player.winPoints,
    player.hostPoints,
    player.bestPlayerPoints,
    player.guessPoints,
    player.totalPoints,
  ]);
  return getPlayers();
};

/**
 * Обновляет данные игрока, найденного по уникальному никнейму.
 */
export const updatePlayer = (
  nickname: string,
  updatedData: Partial<Player>
): Player[] => {
  const sheet = getPlayersSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const nicknameIndex = headers.indexOf('Нікнейм');
  if (nicknameIndex === -1) {
    throw new Error("Заголовок 'Нікнейм' не знайдено");
  }
  for (let i = 1; i < data.length; i += 1) {
    if (data[i][nicknameIndex] === nickname) {
      if (updatedData.name !== undefined) data[i][0] = updatedData.name;
      if (updatedData.nickname !== undefined) data[i][1] = updatedData.nickname;
      if (updatedData.gamesPlayed !== undefined)
        data[i][2] = updatedData.gamesPlayed;
      if (updatedData.fouls !== undefined) data[i][3] = updatedData.fouls;
      if (updatedData.losingPoints !== undefined)
        data[i][4] = updatedData.losingPoints;
      if (updatedData.alivePoints !== undefined)
        data[i][5] = updatedData.alivePoints;
      if (updatedData.winPoints !== undefined)
        data[i][6] = updatedData.winPoints;
      if (updatedData.hostPoints !== undefined)
        data[i][7] = updatedData.hostPoints;
      if (updatedData.bestPlayerPoints !== undefined)
        data[i][8] = updatedData.bestPlayerPoints;
      if (updatedData.guessPoints !== undefined)
        data[i][9] = updatedData.guessPoints;
      if (updatedData.totalPoints !== undefined)
        data[i][10] = updatedData.totalPoints;

      const range = sheet.getRange(i + 1, 1, 1, headers.length);
      range.setValues([data[i].slice(0, headers.length)]);
      break;
    }
  }
  return getPlayers();
};

/**
 * Батчевое обновление нескольких игроков за один вызов
 */
export const batchUpdatePlayers = (
  updates: { nickname: string; updatedData: Partial<Player> }[]
): Player[] => {
  const sheet = getPlayersSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const nicknameIndex = headers.indexOf('Нікнейм');
  if (nicknameIndex === -1) {
    throw new Error("Заголовок 'Нікнейм' не знайдено");
  }

  // Кешируем индексы заголовков для быстрого доступа
  const keyToColIndex: Record<string, number> = {};
  headers.forEach((header, idx) => {
    keyToColIndex[header] = idx;
  });

  updates.forEach(({ nickname, updatedData }) => {
    // eslint-disable-next-line no-plusplus
    for (let i = 1; i < data.length; i++) {
      if (data[i][nicknameIndex] === nickname) {
        // eslint-disable-next-line no-restricted-syntax
        for (const key in updatedData) {
          // eslint-disable-next-line no-continue
          if (key === 'nickname') continue; // Никнейм менять не будем
          const colIndex = keyToColIndex[key];
          if (
            colIndex !== undefined &&
            updatedData[key as keyof Player] !== undefined
          ) {
            data[i][colIndex] = updatedData[key as keyof Player];
          }
        }
        break;
      }
    }
  });

  // Записываем обновленные данные в таблицу за один вызов
  sheet
    .getRange(2, 1, data.length - 1, headers.length)
    .setValues(data.slice(1));

  return getPlayers();
};

/**
 * Удаляет игрока по уникальному никнейму и возвращает обновлённый список игроков.
 */
export const deletePlayer = (nickname: string): Player[] => {
  const sheet = getPlayersSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const nicknameIndex = headers.indexOf('Нікнейм');
  if (nicknameIndex === -1) {
    throw new Error("Заголовок 'Нікнейм' не знайдено");
  }
  for (let i = 1; i < data.length; i += 1) {
    if (data[i][nicknameIndex] === nickname) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  return getPlayers();
};
