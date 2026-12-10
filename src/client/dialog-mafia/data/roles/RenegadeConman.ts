import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Conman extends Role {
  constructor() {
    super(
      'Аферист',
      33,
      [TimesOfDay.NIGHT],
      `Вибирає у когось вкрасти голос(и) для денного голосування.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/StealVote').then(({ default: StealVote }) => {
      const k = new StealVote();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Conman;
