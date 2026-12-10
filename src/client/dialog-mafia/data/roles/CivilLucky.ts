import { ColorsOfRoles, Fractions } from '../enums';
import { LuckyEffect } from '../effects/LuckyEffect';
import Player from '../player';
import Role from './role';

export class Lucky extends Role {
  constructor() {
    super(
      'Талан',
      0,
      [],
      `Ваш захист працює, але перестане працювати, якщо розповість про свій характер. Можете бути заблоковані Коханкою та вмираєте від отруєння.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }

  override addPlayer(player: Player): void {
    player.setEffect(new LuckyEffect());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const runOverEffect = [...pAttributes].find(
      (e) => e instanceof LuckyEffect
    );
    if (runOverEffect) {
      pAttributes.delete(runOverEffect);
    }
  }
}

export default Lucky;
