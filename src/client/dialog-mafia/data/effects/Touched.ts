import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class Touched extends Effect {
  constructor() {
    super('Відвіданий', 2, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD && game) {
      this.settedBy.forEach((id) => {
        const p = game.getPlayerByid(id);
        p?.setStatus(AliveStatus.DEAD);
      });
    }
    this.removeSelf();
  }
}
export default Touched;
