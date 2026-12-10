import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Leader extends Role {
  constructor() {
    super(
      'Лідер Мирних',
      0,
      [],
      `На голосуванні голос має подвійну силу.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }

  override addPlayer(player: Player): void {
    player.setVotes(2);
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    if (player.votes !== 0) {
      player.setVotes(1);
    }
  }
}

export default Leader;
