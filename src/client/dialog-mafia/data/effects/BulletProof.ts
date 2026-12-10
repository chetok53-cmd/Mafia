import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class BulletProof extends Effect {
  constructor() {
    super('Бронежилет', 110, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD) {
      this.parent.setStatus(AliveStatus.ALIVE);
      this.removeSelf();
    }
  }
}
export default BulletProof;
