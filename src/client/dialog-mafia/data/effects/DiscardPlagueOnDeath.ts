import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';
import Plagued from './Plagued';

export class DiscardPlagueOnDeath extends Effect {
  constructor() {
    super('Чумка', 101, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD) {
      const game = this.getGame();
      const role = this.parent.parent;
      if (game && role) {
        game.getAllPlayers().forEach((p) => {
          const pgd = [...p.attributes].find((e) => e instanceof Plagued);
          if (pgd) {
            pgd.removeSelf();
          }
        });
        this.removeSelf();
      }
    }
  }
}
export default DiscardPlagueOnDeath;
