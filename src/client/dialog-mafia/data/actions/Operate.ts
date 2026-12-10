import Action from './action';
import Operated from '../effects/Operated';
import Player from '../player';

export class Operate extends Action {
  constructor() {
    super(
      'Оперувати',
      'Оперувати обраного гравця',
      1,
      new Set([Operated.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default Operate;
