import { AliveStatus } from '../enums';
import Player from '../player';
import InstantKill from './InstantKill';

export class RevengeKill extends InstantKill {
  override inExecute(target: Player[]): void {
    if (!this.parent) {
      throw new Error(`Не установлена роль исполнения`);
    }
    const game = this.getGame();
    if (game?.getCurrentTurn === this.parent) {
      target.forEach((p) => {
        p.setStatus(AliveStatus.DEAD);
      });
    }
  }
}
export default RevengeKill;
