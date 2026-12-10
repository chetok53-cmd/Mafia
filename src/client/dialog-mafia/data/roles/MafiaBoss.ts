import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaBoss extends Role {
  constructor(belongsto: Mafia) {
    super(
      'Дон [М]',
      29,
      [TimesOfDay.NIGHT],
      `Вибирає чий голос не буде враховано на голосуванні вдень.
Замість блокування голосу може перевіряти Містян для пошуку Лідерів.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsto
    );
    import('../actions/BlockToVote').then(({ default: BlockeToVote }) => {
      const k = new BlockeToVote();
      k.setParent(this);
      this.actions.push(k);
    });
    import('../actions/DonCheck').then(({ default: DonCheck }) => {
      const k = new DonCheck();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaBoss;
