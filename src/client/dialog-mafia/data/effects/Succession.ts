import { AliveStatus, TimesOfDay } from '../enums';
import Sectarian from '../roles/Sectarian';
import SectarianHead from '../roles/SectarianHead';
import { Effect } from './effect';

export class Succession extends Effect {
  constructor() {
    super(
      'Спадкоємство',
      110,
      new Set([TimesOfDay.MORNING, TimesOfDay.EVENING])
    );
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD && game?.dayCounter === 1) {
      const sectarian = game.roles.find((r) => r instanceof Sectarian);
      const playersOfSectarian = sectarian?.players;
      if (playersOfSectarian && playersOfSectarian.size !== 0) {
        const player = Array.from(playersOfSectarian)[0];
        const secHead = game.roles.find((r) => r instanceof SectarianHead);
        sectarian.removePlayer(player);
        secHead?.addPlayer(player);
      }
    }
  }
}
export default Succession;
