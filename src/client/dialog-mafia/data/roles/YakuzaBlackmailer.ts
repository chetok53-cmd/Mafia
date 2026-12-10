import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';
import Yakuza from './Yakuza';

export class YakuzaBlackmailer extends Role {
  constructor(belongsTo: Yakuza) {
    super(
      'Шантажист [Я]',
      32,
      [TimesOfDay.NIGHT],
      `Вибирає ціль, щоб змусити мовчати на денному голосуванні.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.YAKUZA,
      belongsTo
    );
    import('../actions/BlockToTalk').then(({ default: BlockToTalk }) => {
      const k = new BlockToTalk();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default YakuzaBlackmailer;
