import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Trapper extends Role {
  constructor() {
    super(
      'Геній пасток',
      2,
      [TimesOfDay.NIGHT],
      `Вибирає, до кого з Містян хочете поставити поворотну ловушку – вона відображає дію того, хто прийшов до мети та потрапив до неї. Усього 2 ловушки на партію.`,
      [],
      ColorsOfRoles.RED,
      true,
      Fractions.CIVIL
    );
    import('../actions/Mirror').then(({ default: Mirror }) => {
      const k = new Mirror();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Trapper;
