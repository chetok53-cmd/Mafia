import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaBeagle extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Крадійка [М]',
      5,
      [TimesOfDay.NIGHT],
      `Вибирає мету, дії якої буде заблоковано (Поточна ніч).
Якщо в ціль стріляють, то гине разом із нею.`,
      [],
      ColorsOfRoles.BLACK,
      true,
      Fractions.MAFIA,
      belongsTo
    );
    import('../actions/Touch').then(({ default: Touch }) => {
      const k = new Touch();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaBeagle;
