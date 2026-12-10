import { getEffectsRegistry } from './_RegistryEffects';
import { AliveStatus, TimesOfDay } from '../enums';
import Blocked from './BlockedA';
import { Effect } from './effect';
import Immunity from './Immunity';
import Herbed from './Herbed';
import SurgicalBlocked from './SurgicalBlocked';

export class SharingImmunity extends Effect {
  constructor() {
    super('Однояйцеве', 102, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    if (!this.parent) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const pAttributes = Array.from(this.parent.attributes);
    const isBlocked =
      (pAttributes.some((e) => e instanceof Blocked) ||
        pAttributes.some((e) => e instanceof SurgicalBlocked)) &&
      !pAttributes.some((e) => e instanceof Herbed);
    if (this.parent.status === AliveStatus.DEAD) {
      const game = this.getGame();
      const role = this.parent.parent;

      if (game && role) {
        if (isBlocked === false) {
          const gemini = [...role.players].find(
            (p) => p !== this.parent && p.status === AliveStatus.ALIVE
          );
          if (gemini) {
            const n =
              game.currentTime === TimesOfDay.MORNING
                ? game.dayCounter
                : game.dayCounter + 1;
            const effectRegistry = getEffectsRegistry();
            const ImmunityConstructor = effectRegistry.get(Immunity.name)!;
            gemini.setEffect(new ImmunityConstructor(n));
          }
        }
        this.removeSelf();
      }
    }
  }
}
export default SharingImmunity;
