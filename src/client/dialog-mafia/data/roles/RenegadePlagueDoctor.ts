import DiscardPlagueOnDeath from '../effects/DiscardPlagueOnDeath';
import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Player from '../player';
import Role from './role';

export class PlagueDoctor extends Role {
  constructor() {
    super(
      'Чумний лікар',
      34,
      [TimesOfDay.NIGHT],
      `Вибирає свою мету, яка буде отруєна та загине через 2 дні.
Наступної ночі буде заражений тій, до кого ходила ціль.
Є імунітет до Чуми.
Що стосується загибелі цієї ролі зараження відступає і всі заражені зцілюються.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.RENEGADE
    );
    import('../actions/Plague').then(({ default: Plague }) => {
      const k = new Plague();
      k.setParent(this);
      this.actions.push(k);
    });
  }

  override addPlayer(player: Player): void {
    player.setEffect(new DiscardPlagueOnDeath());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const runOverEffect = [...pAttributes].find(
      (e) => e instanceof DiscardPlagueOnDeath
    );
    if (runOverEffect) {
      pAttributes.delete(runOverEffect);
    }
  }
}
export default PlagueDoctor;
