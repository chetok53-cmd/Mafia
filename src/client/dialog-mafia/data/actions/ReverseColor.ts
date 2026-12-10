import ReversedColor from '../effects/ReversedColor';
import Player from '../player';
import Action from './action';

export class ReverseColor extends Action {
  constructor() {
    super(
      'Переворот кольору',
      'Переворот кольору грваця',
      1,
      new Set([ReversedColor.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default ReverseColor;
