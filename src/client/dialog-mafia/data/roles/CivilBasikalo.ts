import { ColorsOfRoles, Fractions } from '../enums';
import Role from './role';

export class Basikalo extends Role {
  constructor() {
    super(
      'Базікало',
      0,
      [],
      `Якщо не каже довше 3 секунд, голос на денному голосуванні проти себе`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
  }
}

export default Basikalo;
