import Testifying from '../effects/Testifying';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Witness extends Role {
  constructor() {
    super(
      'Свідок',
      0,
      [],
      `Після смерті (тільки нічний) може обрати, хто матиме алібі на цьому голосуванні.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/InstantTestify').then(({ default: InstantTestify }) => {
      const k = new InstantTestify();
      k.setParent(this);
      this.actions.push(k);
    });
  }

  override addPlayer(player: Player) {
    player.setEffect(new Testifying());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const runOverEffect = [...pAttributes].find((e) => e instanceof Testifying);
    if (runOverEffect) {
      pAttributes.delete(runOverEffect);
    }
  }
}

export default Witness;
