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

export interface playerStats {
  id: number;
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
}

export interface GameMetaData {
  gameNumber: number;
  winningFaction: string;
}
export interface DateWithGamesMetadata {
  date: string;
  gamesMeta: GameMetaData[];
}
