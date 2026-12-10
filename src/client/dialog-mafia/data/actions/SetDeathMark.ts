import Player from '../player';
import DeathMark from '../effects/DeathMark';
import Action from './action';

export class SetDeathMark extends Action {
  constructor() {
    super(
      'Встановити метку',
      'Ставити смертельну метку на гравця',
      1,
      new Set([DeathMark.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default SetDeathMark;
