import Revengeful from '../effects/Revengeful';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Avenger extends Role {
  constructor() {
    super(
      'Месник',
      0,
      [],
      `Як тільки оголошений убитим/страченим, може вбити одного Горожана.
Якщо отруєний, здатність не спрацює.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/RevengeKill').then(({ default: RevengeKill }) => {
      const k = new RevengeKill();
      k.setParent(this);
      this.actions.push(k);
    });
  }

  override addPlayer(player: Player): void {
    player.setEffect(new Revengeful());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const RevengefulEffect = [...pAttributes].find(
      (e) => e instanceof Revengeful
    );
    if (RevengefulEffect) {
      pAttributes.delete(RevengefulEffect);
    }
  }
}

export default Avenger;
