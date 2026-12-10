import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Healed extends Effect {
  constructor() {
    super('Вилікуваний', 4, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD) {
      this.parent.setStatus(AliveStatus.ALIVE);
    }
    this.removeSelf();
  }
}
export default Healed;
