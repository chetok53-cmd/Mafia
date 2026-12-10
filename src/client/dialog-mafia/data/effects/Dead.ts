import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Dead extends Effect {
  constructor() {
    super('Вбитий', 0, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    this.parent.setStatus(AliveStatus.DEAD);
    this.removeSelf();
  }
}
export default Dead;
