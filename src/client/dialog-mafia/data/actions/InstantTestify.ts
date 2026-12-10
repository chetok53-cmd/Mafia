import Action from './action';
import Player from '../player';
import HasAlibi from '../effects/HasAlibi';

export class InstantTestify extends Action {
  constructor() {
    super('Свідчити', 'Дає алібі', 1, new Set([HasAlibi.name]));
  }

  override inExecute(target: Player[]): void {
    if (!this.parent) {
      throw new Error(`Не установлена роль исполнения`);
    }
    this.setEffects(target);
  }
}
export default InstantTestify;
