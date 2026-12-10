import { AliveStatus, TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import { getEffectsRegistry } from './_RegistryEffects';

export class Reported extends Effect {
  constructor() {
    super('Донос', 200, new Set([TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    const game = this.getGame();
    const player = this.parent;
    if (!player || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (player.status !== AliveStatus.DEAD) {
      const BlockedEffect = getEffectsRegistry().get(Blocked.name)!;
      const WitnessRole = game.getRoleByName('Свідок');
      player.setEffectWithGivenRole(new BlockedEffect(), WitnessRole);
    }
    this.removeSelf();
  }
}
export default Reported;
