import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class ReversedColor extends Effect {
  constructor() {
    super('Переворот кольору', 0, new Set([TimesOfDay.MORNING]));
  }

  override inExecute() {
    this.removeSelf();
  }
}
export default ReversedColor;
