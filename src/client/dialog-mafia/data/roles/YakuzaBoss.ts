import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaBoss extends Role {
  constructor(belongsto: Yakuza) {
    super(
      'Шеф-Кайчо [Я]',
      30,
      [TimesOfDay.NIGHT],
      `Вибирає чий голос не буде враховано на голосуванні вдень.
Замість блокування голосу може перевіряти Містян для пошуку Лідерів.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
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
export default YakuzaBoss;
