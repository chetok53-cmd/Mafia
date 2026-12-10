import Dead from '../effects/Dead';
import Player from '../player';
import Civil from '../roles/Civil';
import Action from './action';

export class KillOnlyCivil extends Action {
  constructor() {
    super(
      'Вбити тільки не мирного',
      'Вбиває обраного гравця(ів), які не є мирними',
      1,
      new Set([Dead.name])
    );
  }

  override inExecute(target: Player[]): void {
    if (target[0].parent && !(target[0].parent instanceof Civil)) {
      this.setEffects(target);
    }
  }
}
export default KillOnlyCivil;
