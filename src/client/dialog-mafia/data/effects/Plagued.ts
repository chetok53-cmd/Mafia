import { AliveStatus, TimesOfDay } from '../enums';
import GameSVC from '../GameSVC';
import { Effect } from './effect';

export class Plagued extends Effect {
  installingDay: number | undefined;

  constructor(game?: GameSVC) {
    super('Отруєний чумою', 2, new Set([TimesOfDay.EVENING]));
    this.installingDay = game!.dayCounter;
  }

  override inExecute(): void {
    const game = this.getGame();
    const player = this.parent;
    if (!player || !game) {
      throw new Error('Нету игрока или роли или игры');
    }

    const dayDiff = game.dayCounter - this.installingDay!;
    if (dayDiff === 1) {
      player.setStatus(AliveStatus.DEAD);
      this.removeSelf();
    }
  }
}
export default Plagued;
