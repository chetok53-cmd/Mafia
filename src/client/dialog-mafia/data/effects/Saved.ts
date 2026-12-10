import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';
// import { getEffectsRegistry } from './RegistryEffects';

export class Saved extends Effect {
  constructor() {
    super('Врятований', 3, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!game) {
      throw new Error(`Нет игры`);
    }
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD) {
      this.settedBy.forEach((id) => {
        const p = game.getPlayerByid(id);
        p?.setStatus(AliveStatus.DEAD);
      });
      // const Construct = getEffectsRegistry().get('Immunity');

      this.parent.setStatus(AliveStatus.ALIVE);
      // this.parent.setEffect(new Construct!());
    }
    this.removeSelf();
  }
}
export default Saved;
