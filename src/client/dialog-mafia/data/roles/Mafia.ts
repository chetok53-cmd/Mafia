import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Mafia extends Role {
  constructor() {
    super(
      'Мафiя',
      9,
      [TimesOfDay.NIGHT],
      `Можуть вистрілити у будь-якого мешканця.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA
    );
    import('../actions/Kill').then(({ default: Kill }) => {
      const k = new Kill();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Mafia;
