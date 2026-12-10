import SharingImmunity from '../effects/SharingImmunity';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Gemini extends Role {
  constructor() {
    super(
      'Близнюк',
      0,
      [],
      `Є брат-близнючок, при смерті одного, інший отримує імунітет (Якщо помер уночі то імунітет на весь цей день, якщо страчений, то імунітет наступної доби, якщо вмирають обидві, імунітету не буде).`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }

  override addPlayer(player: Player): void {
    if (
      !Array.from(player.attributes).some((e) => {
        return e instanceof SharingImmunity;
      })
    ) {
      player.setEffect(new SharingImmunity());
    }

    if (this.belongsTo) {
      this.belongsTo.addPlayer(player);
    }
    player.setParent(this);
    this.players.add(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const SharingImmunityEffect = [...pAttributes].find(
      (e) => e instanceof SharingImmunity
    );
    if (SharingImmunityEffect) {
      pAttributes.delete(SharingImmunityEffect);
    }
  }
}

export default Gemini;
