import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaTrickster extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Хитриця [М]',
      38,
      [TimesOfDay.NIGHT],
      `Вночі голосує, денний голос не вважається`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
    import('../actions/InstantVote').then(({ default: InstantVote }) => {
      const k = new InstantVote();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaTrickster;
