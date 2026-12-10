import { TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Mirrored extends Effect {
  constructor() {
    super('Відображення', 104, new Set([TimesOfDay.MORNING]));
  }

  override inExecute() {
    this.removeSelf();
  }
}
export default Mirrored;
