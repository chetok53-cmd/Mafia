import { ColorsOfRoles, Fractions } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaWerewolf extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Перевертень [М]',
      0,
      [],
      `Під час перевірки ця роль – "Червоний" для перевіряючого.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
  }
}
export default MafiaWerewolf;
