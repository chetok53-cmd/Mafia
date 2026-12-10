import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class BlockedToVote extends Effect {
  constructor() {
    super('Блок голосу', 0, new Set([TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    this.removeSelf();
  }
}
export default BlockedToVote;
