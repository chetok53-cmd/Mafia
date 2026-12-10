import Player from '../player';
import Action from './action';
import { ColorsOfRoles } from '../enums';
import ReversedColor from '../effects/ReversedColor';

export class CheckOnePerson extends Action {
  constructor() {
    super(
      'Перевірити гравця',
      'Палец вверх если мирный, или вниз если нет (Серый считается мирным при условии что жив хотябы один черный)',
      1,
      new Set(),
      true
    );
  }

  override inExecute(target: Player[]): boolean {
    const [player] = target;
    const GrayColor = this.getGame()?.getGraysColor();
    const isParentRed =
      player.parent?.color === ColorsOfRoles.RED ||
      player.parent?.name === 'Перевертень [М]' ||
      player.parent?.name === 'Перевертень [Я]' ||
      (player.parent?.color === ColorsOfRoles.GRAY &&
        GrayColor === ColorsOfRoles.RED);
    const hasReversedColor = Array.from(player.attributes).some(
      (effect) => effect instanceof ReversedColor
    );

    if (hasReversedColor) {
      if (isParentRed) {
        return false;
      }
      return true;
    }
    if (isParentRed) {
      return true;
    }
    return false;
  }
}
export default CheckOnePerson;
