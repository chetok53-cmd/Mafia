import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Illusionist extends Role {
  constructor() {
    super(
      'Ілюзіоніст',
      3,
      [TimesOfDay.NIGHT],
      `Може вибрати одного з городян, щоб вивести його з гри на поточну ніч і скасувати всі Його дії і проти Нього.
Також можете вибрати собі.`,
      [],
      ColorsOfRoles.RED,
      true,
      Fractions.CIVIL
    );
    import('../actions/Illusion').then(({ default: Illusion }) => {
      const k = new Illusion();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Illusionist;
