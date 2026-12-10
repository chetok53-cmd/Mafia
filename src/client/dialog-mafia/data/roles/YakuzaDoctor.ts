import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaDoctor extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Медик [Я]',
      18,
      [TimesOfDay.NIGHT],
      `Вибирає кого вилікувати від смерті`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
      belongsTo
    );
    import('../actions/Heal').then(({ default: Heal }) => {
      const k = new Heal();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default YakuzaDoctor;
