import { AliveStatus, TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import Herbed from './Herbed';
import SurgicalBlocked from './SurgicalBlocked';

export class CancelDayVoting extends Effect {
  constructor() {
    super(
      '-Голосування',
      102,
      new Set([TimesOfDay.MORNING, TimesOfDay.EVENING])
    );
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const pAttributes = Array.from(this.parent.attributes);
    const isBlocked =
      (pAttributes.some((e) => e instanceof Blocked) ||
        pAttributes.some((e) => e instanceof SurgicalBlocked)) &&
      !pAttributes.some((e) => e instanceof Herbed);
    if (this.parent.status === AliveStatus.DEAD) {
      const role = this.parent.parent;
      if (game && role) {
        if (isBlocked === false && game.currentTime === TimesOfDay.MORNING) {
          game.appendStats(
            `[color:red]СКАСУВАННЯ ГОЛОСУВАННЯ[/color] через смерть жертви`
          );
          game.clearDayVoting();
          game.skipVoting = true;
        }
        this.removeSelf();
      }
    }
  }
}
export default CancelDayVoting;
