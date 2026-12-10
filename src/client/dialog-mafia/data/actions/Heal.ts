import Healed from '../effects/Healed';
import Player from '../player';
import Action from './action';

export class Heal extends Action {
  constructor() {
    super(
      'Вылечить',
      'Вылечивает выбранного игрока',
      1,
      new Set([Healed.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default Heal;
