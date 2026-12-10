import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Blocked extends Effect {
  constructor() {
    super('Заблоковано', 104, new Set([TimesOfDay.MORNING]));
  }

  override inExecute() {
    this.removeSelf();
  }
}
export default Blocked;
