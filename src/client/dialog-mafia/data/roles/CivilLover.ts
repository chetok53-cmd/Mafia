import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Lover extends Role {
  constructor() {
    super(
      'Коханка',
      4,
      [TimesOfDay.NIGHT],
      `Вибирає мету, нічні дії якої будуть заблоковані. Якщо у вашу мету стріляють, то ви гинете разом із нею.
Також Вашій нічній «жертві» надається Алібі – вдень її не можна буде страчувати.`,
      [],
      ColorsOfRoles.RED,
      true,
      Fractions.CIVIL
    );
    import('../actions/LovelyTouch').then(({ default: LovelyTouch }) => {
      const k = new LovelyTouch();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}

export default Lover;
