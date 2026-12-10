import DoubleTurn from '../effects/doubleTurn';
import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Player from '../player';
import Mafia from './Mafia';
import Role from './role';

export class Agent extends Role {
  constructor(belongsto: Mafia) {
    super(
      'Агент',
      10,
      [TimesOfDay.NIGHT],
      `Вночі прокидається разом із Мафією, та допомагає з вибором мети. Якщо вночі Мафия вбила цю роль, то Мафія ходить вдруге (Підряд). Може після ходу Мафії змінити мету пострілу.
Один раз за гру можна відкрити одного із гравців Мафії місту.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL,
      belongsto
    );
    import('../actions/ChangeMafiaShoot').then(
      ({ default: ChangeMafiaShoot }) => {
        const k = new ChangeMafiaShoot();
        k.setParent(this);
        this.actions.push(k);
      }
    );
  }

  override addPlayer(player: Player): void {
    if (
      !Array.from(player.attributes).some((e) => {
        return e instanceof DoubleTurn;
      })
    ) {
      player.setEffect(new DoubleTurn());
    }

    if (this.belongsTo) {
      this.belongsTo.addPlayer(player);
    }
    player.setParent(this);
    this.players.add(player);
  }

  override removePlayer(player: Player) {
    super.removePlayer(player);
    const pAttributes = player.attributes;
    const doubleTurnEffect = [...pAttributes].find(
      (e) => e instanceof DoubleTurn
    );
    if (doubleTurnEffect) {
      pAttributes.delete(doubleTurnEffect);
    }
  }
}

export default Agent;
