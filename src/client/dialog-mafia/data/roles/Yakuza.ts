import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Yakuza extends Role {
  constructor() {
    super(
      'Якудза',
      11,
      [TimesOfDay.NIGHT],
      `Можуть вистрілити у будь-якого мешканця.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA
    );
    import('../actions/Kill').then(({ default: Kill }) => {
      const k = new Kill();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Yakuza;
