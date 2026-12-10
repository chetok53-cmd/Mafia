import RunOver from '../effects/RunOver';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Defector extends Role {
  constructor() {
    super(
      'Перебіжчик',
      0,
      [],
      `Якщо цю роль вбиває Мафія/Якудза, приєднується до них. Якщо хтось інший – гине.
Перемагає зі стороною, до якої належите до кінця Партії.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }

  override addPlayer(player: Player) {
    player.setEffect(new RunOver());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const runOverEffect = [...pAttributes].find((e) => e instanceof RunOver);
    if (runOverEffect) {
      pAttributes.delete(runOverEffect);
    }
  }
}

export default Defector;
