import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Poisoner extends Role {
  constructor() {
    super(
      'Отруїтель',
      14,
      [TimesOfDay.NIGHT],
      `Вибирає ціль. Вона вважається отруєною та гине після денного голосування.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/Poison').then(({ default: Poison }) => {
      const k = new Poison();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Poisoner;
