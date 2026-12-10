import { ColorsOfRoles, Fractions } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaWerewolf extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Перевертень [Я]',
      0,
      [],
      `Під час перевірки ця роль – "Червоний" для перевіряючого.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
      belongsTo
    );
  }
}
export default YakuzaWerewolf;
