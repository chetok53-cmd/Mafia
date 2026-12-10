import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaAdvocate extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Адквокат [Я]',
      21,
      [TimesOfDay.NIGHT],
      `Вибирає ціль для «перевороту» кольору будь-якого з Містян (На поточну ніч).`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
      belongsTo
    );
    import('../actions/ReverseColor').then(({ default: ReverseColor }) => {
      const k = new ReverseColor();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default YakuzaAdvocate;
