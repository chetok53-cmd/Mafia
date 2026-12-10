import Optimistic from '../effects/Optimistic';
import { ColorsOfRoles, Fractions } from '../enums';
import Player from '../player';
import Role from './role';

export class Optimist extends Role {
  constructor() {
    super(
      'Оптиміст',
      0,
      [],
      `Якщо гине, зможе зробити передсмертне голосування у когось на день. (Тільки після ночі)`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/InstantVote').then(({ default: InstantVote }) => {
      const k = new InstantVote();
      k.setParent(this);
      this.actions.push(k);
    });
  }

  override addPlayer(player: Player): void {
    player.setEffect(new Optimistic());
    super.addPlayer(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const runOverEffect = [...pAttributes].find((e) => e instanceof Optimistic);
    if (runOverEffect) {
      pAttributes.delete(runOverEffect);
    }
  }
}

export default Optimist;
