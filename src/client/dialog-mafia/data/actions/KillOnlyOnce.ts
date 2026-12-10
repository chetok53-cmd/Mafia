import Dead from '../effects/Dead';
import Player from '../player';
import Action from './action';

export class KillOnlyOnce extends Action {
  shooted = false;

  constructor() {
    super(
      'Останній постріл',
      'Вбиває обраного гравця, може вистрілити лише один раз',
      1,
      new Set([Dead.name])
    );
  }

  override inExecute(target: Player[]): void {
    if (target[0] && this.shooted === false) {
      this.setEffects(target);
      this.shooted = true;
    }
  }
}
export default KillOnlyOnce;
