import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaTrickster extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Хитриця [Я]',
      39,
      [TimesOfDay.NIGHT],
      `Вночі голосує, денний голос не вважається`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
      belongsTo
    );
    import('../actions/InstantVote').then(({ default: InstantVote }) => {
      const k = new InstantVote();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default YakuzaTrickster;
