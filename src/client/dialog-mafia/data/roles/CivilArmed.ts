import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Armed extends Role {
  constructor() {
    super(
      'Озброєний',
      28,
      [TimesOfDay.NIGHT],
      `Може вистрілити один раз за партію у будь-кого.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/KillOnlyOnce').then(({ default: KillOnlyOnce }) => {
      const k = new KillOnlyOnce();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Armed;
