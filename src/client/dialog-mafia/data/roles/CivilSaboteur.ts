import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Saboteur extends Role {
  constructor() {
    super(
      'Саботажник',
      1,
      [TimesOfDay.NIGHT],
      `Один раз за партію може скасувати всі нічні події.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/Sabotage').then(({ default: Sabotage }) => {
      const k = new Sabotage();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Saboteur;
