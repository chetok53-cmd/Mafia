import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class CivilInvestigator extends Role {
  constructor() {
    super(
      'Сищик',
      23,
      [TimesOfDay.NIGHT],
      `Може перевірити чи вистрілити у будь-якого гравця. Перевірка покаже, чи є ціль мирним чи будь-якою іншою роллю.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/CheckCivilorNotStrict').then(
      ({ default: CheckCivilorNotStrict }) => {
        const k = new CheckCivilorNotStrict();
        k.setParent(this);
        this.actions.push(k);
      }
    );
    import('../actions/Kill').then(({ default: Kill }) => {
      const k = new Kill();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default CivilInvestigator;
