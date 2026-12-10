import Saved from '../effects/Saved';
import Player from '../player';
import Action from './action';

export class Save extends Action {
  constructor() {
    super(
      'Спасти',
      'Умирает вместо выбранного игрока',
      1,
      new Set([Saved.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default Save;
