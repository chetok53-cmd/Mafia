import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class InLover extends Role {
  constructor() {
    super(
      'Закоханий',
      0,
      [TimesOfDay.NIGHT],
      `Закоханий спочатку обирає, кого кохає.
Якщо його кохана помирає вночі, він помирає разом з нею.
Якщо вдень - він стає маніяком і мстить.`,
      [],
      ColorsOfRoles.RED,
      true,
      Fractions.CIVIL
    );
    import('../actions/love').then(({ default: Love }) => {
      const k = new Love();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default InLover;
