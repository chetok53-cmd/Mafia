import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaBeagle extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Крадійка [Я]',
      6,
      [TimesOfDay.NIGHT],
      `Вибирає мету, дії якої буде заблоковано (Поточна ніч). Якщо в ціль стріляють, то гине разом із нею.`,
      [],
      ColorsOfRoles.BLACK,
      true,
      Fractions.YAKUZA,
      belongsTo
    );
    import('../actions/Touch').then(({ default: Touch }) => {
      const k = new Touch();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default YakuzaBeagle;
