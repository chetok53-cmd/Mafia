import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Poisoned extends Effect {
  constructor() {
    super('Отруєний', 2, new Set([TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    if (this.parent) {
      this.parent.setStatus(AliveStatus.DEAD);
      this.removeSelf();
    }
  }
}
export default Poisoned;
