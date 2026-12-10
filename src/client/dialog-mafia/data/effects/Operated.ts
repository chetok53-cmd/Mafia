import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';
import SurgicalBlock from './SurgicalBlocked';

export class Operated extends Effect {
  constructor() {
    super('Прооперований', 5, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const game = this.getGame();
    if (game && this.parent.status === AliveStatus.DEAD) {
      this.parent.setStatus(AliveStatus.ALIVE);
      this.parent.setEffectWithGivenRole(
        new SurgicalBlock(),
        game.getRoleByName('Хірург')
      );
    }
    this.removeSelf();
  }
}
export default Operated;
