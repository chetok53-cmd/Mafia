import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Illusioned extends Effect {
  constructor() {
    super('Ілюзія', 104, new Set([TimesOfDay.MORNING]));
  }

  override inExecute() {
    this.removeSelf();
  }
}
export default Illusioned;
