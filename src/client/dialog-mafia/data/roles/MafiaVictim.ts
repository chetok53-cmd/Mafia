import CancelDayVoting from '../effects/CancelDayVoting';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Mafia from './Mafia';
import Role from './role';

export class MafiaVictim extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Жертва [М]',
      0,
      [],
      `Якщо цю роль вб'ють – денного голосування не буде, лише обговорення.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
  }

  override addPlayer(player: Player): void {
    player.setEffect(new CancelDayVoting());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const CancelDayVotingEffect = [...pAttributes].find(
      (e) => e instanceof CancelDayVoting
    );
    if (CancelDayVotingEffect) {
      pAttributes.delete(CancelDayVotingEffect);
    }
  }
}

export default MafiaVictim;
