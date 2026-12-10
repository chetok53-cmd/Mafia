import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Immunity extends Effect {
  counter = 0;

  constructor(setCounter?: number) {
    super('Імунітет', 100, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
    if (setCounter) {
      this.counter = setCounter;
    }
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const setted = this.counter > 0 ? this.counter : 1;

    if (game.dayCounter === setted && game.currentTime === TimesOfDay.MORNING) {
      if (this.parent.status === AliveStatus.DEAD) {
        this.parent.setStatus(AliveStatus.ALIVE);
        return;
      }
    }
    if (game.dayCounter === setted && game.currentTime === TimesOfDay.EVENING) {
      if (this.parent.status === AliveStatus.DEAD) {
        this.parent.setStatus(AliveStatus.ALIVE);
        if (this.parent.executed === true) {
          this.parent.setExecuted(false);
        }
      }
      this.removeSelf();
      return;
    }
    if (game.dayCounter > setted) {
      this.removeSelf();
    }
  }
}
export default Immunity;
