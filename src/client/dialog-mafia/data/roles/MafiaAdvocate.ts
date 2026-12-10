import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaAdvocate extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Адквокат [М]',
      20,
      [TimesOfDay.NIGHT],
      `Вибирає ціль для «перевороту» кольору будь-якого з Містян (На поточну ніч).`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
    import('../actions/ReverseColor').then(({ default: ReverseColor }) => {
      const k = new ReverseColor();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaAdvocate;
