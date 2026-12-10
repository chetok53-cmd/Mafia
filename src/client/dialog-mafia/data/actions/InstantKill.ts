import { Action } from './action';
import { AliveStatus } from '../enums';
import Player from '../player';
import Immunity from '../effects/Immunity';

export class InstantKill extends Action {
  constructor() {
    super('Убить мгновенно', 'Убивает выбранного игрока(ов)', 1, new Set());
  }

  override inExecute(target: Player[]): void {
    if (!this.parent) {
      throw new Error(`Не установлена роль исполнения`);
    }
    target.forEach((p) => {
      if (![...p.attributes].some((e) => e instanceof Immunity))
        p.setStatus(AliveStatus.DEAD);
    });
  }
}
export default InstantKill;
