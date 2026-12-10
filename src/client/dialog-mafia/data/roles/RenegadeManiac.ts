import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Maniac extends Role {
  constructor() {
    super(
      'Манiяк',
      12,
      [TimesOfDay.NIGHT],
      `Може вистрілити в одного із мешканців.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/Kill').then(({ default: Kill }) => {
      const k = new Kill();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Maniac;
