import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class DarkPriest extends Role {
  constructor() {
    super(
      'Темний жрець',
      27,
      [TimesOfDay.NIGHT],
      `Щоночі накидає мітку смерті 1 гравцю, коли вмирає, всі мітки спрацьовують і вбивають тих, у кого вони`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/SetDeathMark').then(({ default: SetDeathMark }) => {
      const k = new SetDeathMark();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default DarkPriest;
