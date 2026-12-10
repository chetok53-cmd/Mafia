import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Doctor extends Role {
  constructor() {
    super(
      'Лікар',
      15,
      [TimesOfDay.NIGHT],
      `Може вибрати одного з городян, щоб урятувати його. Також може вибрати собі. Якщо вирішить вилікувати одного чоловіка дві ночі поспіль, його вбито.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/Heal').then(({ default: Heal }) => {
      const k = new Heal();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Doctor;
