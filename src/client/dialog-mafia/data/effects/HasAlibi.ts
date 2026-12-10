import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class HasAlibi extends Effect {
  constructor() {
    super('Алібі', 0, new Set([TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    this.removeSelf();
  }
}
export default HasAlibi;
