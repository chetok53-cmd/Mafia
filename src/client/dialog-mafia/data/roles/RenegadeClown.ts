import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Clown extends Role {
  constructor() {
    super(
      'Клоун',
      8,
      [TimesOfDay.NIGHT],
      `Вибирає у когось із Містян візьме здатність і до когось її застосувати. Чи не дізнається результат перевірок.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/StealAction').then(({ default: StealAction }) => {
      const k = new StealAction();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default Clown;
