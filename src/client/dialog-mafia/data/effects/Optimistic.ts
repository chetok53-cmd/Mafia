import { AliveStatus, TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import Herbed from './Herbed';
import SurgicalBlocked from './SurgicalBlocked';

export class Optimistic extends Effect {
  constructor() {
    super(
      'Оптимістичний',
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
          game.addMorningOrEveningRoles(role);
        }
        this.removeSelf();
      }
    }
  }
}
export default Optimistic;
