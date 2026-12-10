import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class BlockedToTalk extends Effect {
  constructor() {
    super('Мовчанка', 0, new Set([TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    this.removeSelf();
  }
}
export default BlockedToTalk;
