import BlockToTalk from '../actions/BlockToTalk';
import BlockToVote from '../actions/BlockToVote';
import { TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import Poisoned from './Poisoned';
import SurgicalBlocked from './SurgicalBlocked';

export class Herbed extends Effect {
  constructor() {
    super('Травушка', 103, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
  }

  override inExecute() {
    const player = this.parent;
    const game = this.getGame();
    if (!game) {
      throw new Error('Не установлена игра');
    }
    if (!player) {
      throw new Error(`Не установлена роль исполнения`);
    }
    if (game.currentTime === TimesOfDay.MORNING) {
      const effectsToBeRemoved = new Set<Effect>();
      player.attributes.forEach((effect) => {
        if (
          effect instanceof BlockToTalk ||
          effect instanceof BlockToVote ||
          effect instanceof Blocked ||
          effect instanceof SurgicalBlocked ||
          effect instanceof Poisoned
        ) {
          effectsToBeRemoved.add(effect);
        }
      });
      effectsToBeRemoved.forEach((effect) => {
        effect.removeSelf();
      });
      return;
    }
    if (game.currentTime === TimesOfDay.EVENING) {
      this.removeSelf();
    }
  }
}
export default Herbed;
