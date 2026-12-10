import Action from './action';
import Player from '../player';
import Dead from '../effects/Dead';

export class Kill extends Action {
  constructor() {
    super('Убить', 'Убивает выбранного игрока(ов)', 1, new Set([Dead.name]));
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default Kill;
