import { Immunity } from './Immunity';
import { AliveStatus, TimesOfDay } from '../enums';
import Mafia from '../roles/Mafia';
import Dead from './Dead';
import { Effect } from './effect';
import Healed from './Healed';
import Saved from './Saved';

export class DoubleTurn extends Effect {
  constructor() {
    super('Тригер Агент', 100, new Set([TimesOfDay.NIGHT]));
  }

  override inExecute(): void {
    const game = this.getGame();
    const player = this.parent;
    if (!player || !game) {
      throw new Error('Не установлен для игрока или нету игры');
    }

    // Ищем эффект, который означает, что игрок "умер" (например, instanceof Dead или по имени "Убитый")
    const pAttributes = [...player.attributes];
    const deadEffect = pAttributes.find((effect) => effect instanceof Dead);
    const HealedEffects = pAttributes.some(
      (e) => e instanceof Healed || e instanceof Saved || e instanceof Immunity
    );

    if (deadEffect && !HealedEffects) {
      const setters = [...deadEffect.settedBy];
      const onlyMafia = setters.every((id) => {
        const p = game.getPlayerByid(id)?.parent;
        return p instanceof Mafia || p?.belongsTo instanceof Mafia;
      });
      if (onlyMafia) {
        player.setStatus(AliveStatus.DEAD);
        game.setTurn(game.getRoleByName(Mafia.name));
        this.removeSelf();
      }
    }
  }
}
export default DoubleTurn;
