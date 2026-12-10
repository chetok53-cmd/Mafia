import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Surgeon extends Role {
  constructor() {
    super(
      'Хірург',
      16,
      [TimesOfDay.NIGHT],
      `Може вибрати одного з Містян. Якщо у ціль стріляли – вона не помре, але втратити свої здібності. Не можете вибрати собі.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/Operate').then(({ default: Operate }) => {
      const k = new Operate();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Surgeon;
