import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Priest extends Role {
  constructor() {
    super(
      'Священик',
      25,
      [TimesOfDay.NIGHT],
      `Вибирає, чию роль із живих городян хоче дізнатися, проте й мета дізнається, що ця роль є Священиком.
Замість перевірки може зробити постріл у будь-кого`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/CheckRole').then(({ default: CheckRole }) => {
      const k = new CheckRole();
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

export default Priest;
