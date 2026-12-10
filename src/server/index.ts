import {
  deletePlayer,
  updatePlayer,
  addPlayer,
  getPlayers,
} from './playerSheet';
import {
  addGameWithPlayers,
  getAllGamesWithPlayers,
  updateGameWithPlayers,
  deleteGameWithPlayers,
  getGamesByDate,
  getDatesWithGames,
  getLatestGame,
  testGetLatestGame,
  testGetDatesWithGames,
  testGamesByDate,
  testGetAllGamesWithPlayers,
  getDatesWithGamesMetadata,
  getGameWithPlayers,
} from './gamesPlayerStatsSheet';
import doGet from './initClientApp';
import { initSS } from './sheets';

initSS('MAFIAGAME');
const version = '2.0.5';
const getVersion = () => version;

// Public functions must be exported as named exports
export {
  deletePlayer,
  updatePlayer,
  addPlayer,
  getPlayers,
  doGet,
  addGameWithPlayers,
  getAllGamesWithPlayers,
  updateGameWithPlayers,
  deleteGameWithPlayers,
  getGamesByDate,
  getDatesWithGames,
  getDatesWithGamesMetadata,
  getLatestGame,
  getGameWithPlayers,
  testGetLatestGame,
  testGetDatesWithGames,
  testGamesByDate,
  testGetAllGamesWithPlayers,
  getVersion,
};
