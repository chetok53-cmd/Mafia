import { ColorsOfRoles } from '../enums';
import Player from '../player';
import Action from './action';
import ReversedColor from '../effects/ReversedColor';

export class CheckColorsOfTwo extends Action {
  constructor() {
    super(
      'Перевірити гравця',
      'Палец вверх если принадлежат одной фракции, вниз, если нет',
      2,
      new Set(),
      true
    );
  }

  private checkColor(player: Player): ColorsOfRoles {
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
        return ColorsOfRoles.BLACK;
      }
      return ColorsOfRoles.RED;
    }
    if (isParentRed) {
      return ColorsOfRoles.RED;
    }
    return ColorsOfRoles.BLACK;
  }

  override inExecute(target: Player[]): boolean | undefined {
    if (target[0] && target[1]) {
      return this.checkColor(target[0]) === this.checkColor(target[1]);
    }
    return undefined;
  }
}
export default CheckColorsOfTwo;
