import { ColorsOfRoles, Fractions } from '../enums';
import Role from './role';

export class Civil extends Role {
  constructor() {
    super(
      'Житель',
      0,
      [],
      `Вночі тихо спить. Немає спеціальних здібностей.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }
}

export default Civil;
