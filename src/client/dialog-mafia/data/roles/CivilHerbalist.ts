import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Herbalist extends Role {
  constructor() {
    super(
      'Травник',
      7,
      [TimesOfDay.NIGHT],
      `Вибирає, кого вилікувати від негативних ефектів (отруєння/блок дії/блок голосу/блок розмови)`,
      [],
      ColorsOfRoles.RED,
      true,
      Fractions.CIVIL
    );
    import('../actions/Herb').then(({ default: Herb }) => {
      const k = new Herb();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Herbalist;
