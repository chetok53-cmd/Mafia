import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';
import SectarianHead from './SectarianHead';

export class Sectarian extends Role {
  constructor(belongsTo: SectarianHead) {
    super(
      'Cектант',
      0,
      [],
      'Раб секти, нічого не може',
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.SECT,
      belongsTo
    );
  }

  override addPlayer(player: Player) {
    player.setParent(this);
    this.players.add(player);
  }
}
export default Sectarian;
