import { AliveStatus, TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import Healed from './Healed';
import Herbed from './Herbed';
import Immunity from './Immunity';
import Operated from './Operated';
import Poisoned from './Poisoned';
import Saved from './Saved';

export class LuckyEffect extends Effect {
  constructor() {
    super('Везучий', 1, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    const game = this.getGame();

    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const isDead = this.parent.status === AliveStatus.DEAD;
    const pAttributes = [...this.parent.attributes];
    if (game && game.getCurrentTime() === TimesOfDay.MORNING && isDead) {
      const HealingEffects = pAttributes.some(
        (e) =>
          e instanceof Saved ||
          e instanceof Healed ||
          e instanceof Immunity ||
          e instanceof Operated
      );
      const BlockedWithoutHerbed =
        pAttributes.some((e) => e instanceof Blocked) &&
        !pAttributes.some((e) => e instanceof Herbed);
      if (isDead && BlockedWithoutHerbed && !HealingEffects) {
        this.removeSelf();
        return;
      }
      this.parent.setStatus(AliveStatus.ALIVE);
      return;
    }
    if (game && game.getCurrentTime() === TimesOfDay.EVENING) {
      if (
        this.parent.executed === true ||
        (pAttributes.some((e) => e instanceof Poisoned) &&
          !pAttributes.some((e) => e instanceof Immunity))
      ) {
        this.removeSelf();
        return;
      }
      this.parent.setStatus(AliveStatus.ALIVE);
    }
  }
}
export default LuckyEffect;
