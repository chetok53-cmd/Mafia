import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Revolutionary extends Role {
  constructor() {
    super(
      'Радикал',
      13,
      [TimesOfDay.NIGHT],
      `Вибирає у когось із Містян хочете вистрілити. Якщо мета – мирна, то не загине.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/KillOnlyCivil').then(({ default: KillOnlyCivil }) => {
      const k = new KillOnlyCivil();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Revolutionary;
