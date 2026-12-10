import { AliveStatus, TimesOfDay } from '../enums';
import { getRoleRegistry } from '../roles/_RegistryRoles';
import { Effect } from './effect';

export class InLove extends Effect {
  constructor() {
    super('Влюблений', 102, new Set([TimesOfDay.MORNING, TimesOfDay.EVENING]));
  }

  override inExecute(): void {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    if (this.parent.status === AliveStatus.DEAD) {
      const loverRolePlayer = game.getPlayerByid([...this.settedBy][0])!;
      const isLover = loverRolePlayer.parent!.name === 'Закоханий';
      if (game.currentTime === TimesOfDay.MORNING && isLover) {
        loverRolePlayer.status = AliveStatus.DEAD;
      }
      if (
        game.currentTime === TimesOfDay.EVENING &&
        loverRolePlayer.status !== AliveStatus.DEAD &&
        isLover
      ) {
        const maniacIngame = game.roles.find((r) => r.name === 'Манiяк');
        const prole = loverRolePlayer.parent;
        if (!maniacIngame) {
          const Maniac = getRoleRegistry().get('Манiяк')!.constructor;
          const newManiac = new Maniac();
          prole!.removePlayer(loverRolePlayer);
          game.removeRole(prole!);
          newManiac.addPlayer(loverRolePlayer);
          game.addRole(newManiac);
          game.setSortedNightRoles();
        } else if (
          [...maniacIngame.players].every((p) => p.status === AliveStatus.DEAD)
        ) {
          prole!.removePlayer(loverRolePlayer);
          game.removeRole(prole!);
          maniacIngame.addPlayer(loverRolePlayer);
        } else {
          loverRolePlayer.status = AliveStatus.DEAD;
        }
      }
      this.removeSelf();
    }
  }
}
export default InLove;
