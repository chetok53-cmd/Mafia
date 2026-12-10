import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Mafia from './Mafia';
import Role from './role';

export class MafiaBlackmailer extends Role {
  constructor(belongsTo: Mafia) {
    super(
      'Шантажист [М]',
      31,
      [TimesOfDay.NIGHT],
      `Вибирає ціль, щоб змусити мовчати на денному голосуванні.`,
      [],
      ColorsOfRoles.BLACK,
      false,
      Fractions.MAFIA,
      belongsTo
    );
    import('../actions/BlockToTalk').then(({ default: BlockToTalk }) => {
      const k = new BlockToTalk();
      k.setParent(this);
      this.actions.push(k);
    });
  }
}
export default MafiaBlackmailer;
