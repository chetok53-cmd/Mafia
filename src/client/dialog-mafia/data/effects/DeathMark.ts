import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';
import Immunity from './Immunity';

export class DeathMark extends Effect {
  constructor() {
    super(
      'Мітка смерті',
      99,
      new Set([TimesOfDay.MORNING, TimesOfDay.EVENING])
    );
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const isDarkPriestDead = [
      ...game.getRoleByName('Темний жрець').players,
    ].every((darkPriestPlayer) => {
      const dpAttrs = [...darkPriestPlayer.attributes];
      const isDPSaved = dpAttrs.some((e) => e instanceof Immunity);
      const isDPDead = darkPriestPlayer.status === AliveStatus.DEAD;

      return isDPDead && !isDPSaved;
    });
    if (isDarkPriestDead) {
      this.parent.setStatus(AliveStatus.DEAD);
      this.removeSelf();
    }
  }
}
export default DeathMark;
