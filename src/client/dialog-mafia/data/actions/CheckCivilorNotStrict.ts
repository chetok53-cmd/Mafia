import Player from '../player';
import Action from './action';
import { ColorsOfRoles } from '../enums';
import ReversedColor from '../effects/ReversedColor';

export class CheckCivilorNotStrict extends Action {
  constructor() {
    super(
      'Перевірити гравця на мирність',
      'Палец вверх если мирный, или вниз если нет (Серый будет черным)',
      1,
      new Set(),
      true
    );
  }

  // eslint-disable-next-line class-methods-use-this
  override inExecute(target: Player[]): boolean {
    const [player] = target;
    const isParentRed =
      player.parent?.color === ColorsOfRoles.RED ||
      player.parent?.name === 'Перевертень [М]' ||
      player.parent?.name === 'Перевертень [Я]';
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
export default CheckCivilorNotStrict;
