import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Detective extends Role {
  constructor() {
    super(
      'Детектив',
      22,
      [TimesOfDay.NIGHT],
      `Перевіряє будь-якого городянина на приналежність до фракції. Якщо Червона фракція покаже палець вгору, якщо Чорна вниз.
Замість перевірки може зробити постріл будь-кого.`,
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

export default Detective;
