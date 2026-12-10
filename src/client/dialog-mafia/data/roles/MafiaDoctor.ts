import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaDoctor extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Медик [М]',
      17,
      [TimesOfDay.NIGHT],
      `Вибирає кого вилікувати від смерті.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
    import('../actions/Heal').then(({ default: Heal }) => {
      const k = new Heal();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaDoctor;
