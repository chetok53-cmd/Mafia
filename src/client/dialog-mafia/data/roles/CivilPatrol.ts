import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Patrol extends Role {
  constructor() {
    super(
      'Патрульний',
      26,
      [TimesOfDay.NIGHT],
      `Вночі прокидаєтеся, щоб перевірити, чи живий Детектив, якщо ні - забираєте його здібності та використовуєте на свій розсуд.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/CheckOnePerson').then(({ default: CheckOnePerson }) => {
      const k = new CheckOnePerson();
      k.setParent(this);
      this.actions.push(k);
    });
    import('../actions/Kill').then(({ default: Kill }) => {
      const k = new Kill();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Patrol;
