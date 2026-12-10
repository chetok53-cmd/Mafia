import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Player from '../player';
import Role from './role';
import Succession from '../effects/Succession';

export class SectarianHead extends Role {
  constructor() {
    super(
      'Глава секты',
      35,
      [TimesOfDay.NIGHT],
      `Вибирає, кого з Містян завербувати у культ. Цей гравець повністю втрачає свою роль і стає рабом.
Якщо гравця цієї ролі вбили або стратили в першу добу, перший завербований Культист стане Главою культу і зможе вербувати далі.`,
      [],
      ColorsOfRoles.GRAY,
      false,
      Fractions.SECT
    );
    import('../actions/ChangeRoleToSectant').then(
      ({ default: ChangeRoleToSectant }) => {
        const k = new ChangeRoleToSectant();
        k.setParent(this);
        this.actions.push(k);
      }
    );
  }

  override addPlayer(player: Player): void {
    player.setEffect(new Succession());
    super.addPlayer(player);
  }
}
export default SectarianHead;
