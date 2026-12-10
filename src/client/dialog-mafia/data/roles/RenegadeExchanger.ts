import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Exchanger extends Role {
  constructor() {
    super(
      'Майстер обміну',
      36,
      [TimesOfDay.NIGHT],
      `Вибирає 2 цілі між якими поміняє Ролі.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/ChangeRoleOfTwo').then(
      ({ default: ChangeRoleOfTwo }) => {
        const k = new ChangeRoleOfTwo();
        k.setParent(this);
        this.actions.push(k);
      }
    );
  }
}
export default Exchanger;
