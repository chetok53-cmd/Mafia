import { TimesOfDay } from '../enums';
import Mafia from '../roles/Mafia';
import Yakuza from '../roles/Yakuza';
import Blocked from './BlockedA';
import Dead from './Dead';
import { Effect } from './effect';
import Healed from './Healed';
import Herbed from './Herbed';
import Immunity from './Immunity';
import Operated from './Operated';
import Saved from './Saved';

export class RunOver extends Effect {
  constructor() {
    super('Перебігаючий', -1, new Set([TimesOfDay.MORNING]));
  }

  override inExecute(): void {
    const game = this.getGame();
    const player = this.parent;
    const playersRole = player?.parent;
    if (!player || !game || !playersRole) {
      throw new Error(`Нет игрока над которым исполнять эффект`);
    }
    const pAttributes = [...player.attributes];
    const deadEffect = pAttributes.find((e) => e instanceof Dead);
    const healingEffects = pAttributes.some(
      (e) =>
        e instanceof Healed ||
        e instanceof Saved ||
        e instanceof Immunity ||
        e instanceof Operated
    );
    const hasBlocked = pAttributes.some((e) => e instanceof Blocked);
    const hasHerbed = pAttributes.some((e) => e instanceof Herbed);
    const blockedWithoutHerbed = hasBlocked && !hasHerbed;
    if (deadEffect && !healingEffects) {
      if (blockedWithoutHerbed) {
        this.removeSelf();
        return;
      }

      const setters = [...deadEffect.settedBy];
      const onlyMafia = setters.every((id) => {
        const p = game.getPlayerByid(id)?.parent;
        const isprevMafia = game.eveningSnapshot.find(
          (snap) => snap.id === id && snap.rolename === 'Мафiя'
        );
        return (
          p instanceof Mafia || p?.belongsTo instanceof Mafia || isprevMafia
        );
      });

      const onlyYakuza = setters.every((id) => {
        const p = game.getPlayerByid(id)?.parent;
        const isprevYakuza = game.eveningSnapshot.find(
          (snap) => snap.id === id && snap.rolename === 'Якудза'
        );
        return (
          p instanceof Yakuza || p?.belongsTo instanceof Yakuza || isprevYakuza
        );
      });

      if (onlyMafia || onlyYakuza) {
        player.removeEffect(deadEffect);
        const newRole = onlyMafia
          ? game.getRoleByName(Mafia.name)
          : game.getRoleByName(Yakuza.name);

        playersRole.removePlayer(player);
        newRole.addPlayer(player);
      }

      this.removeSelf();
    }
  }
}
export default RunOver;
