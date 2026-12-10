import BulletProof from '../effects/BulletProof';
import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Player from '../player';
import Role from './role';

export class Bodyguard extends Role {
  constructor() {
    super(
      'Бодiгард',
      19,
      [TimesOfDay.NIGHT],
      `Одягнений бронежилет, який витримує 1 постріл, другий буде смертельним.
Вибирає, кого з Містян «захищатимете», якщо в нього стрілятимуть - прийме вогонь на собі.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/Save').then(({ default: Save }) => {
      const k = new Save();
      k.setParent(this);
      this.actions.push(k);
    });
  }

  override addPlayer(player: Player): void {
    player.setEffect(new BulletProof());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const BulletProofEffect = [...pAttributes].find(
      (e) => e instanceof BulletProof
    );
    if (BulletProofEffect) {
      pAttributes.delete(BulletProofEffect);
    }
  }
}
export default Bodyguard;
