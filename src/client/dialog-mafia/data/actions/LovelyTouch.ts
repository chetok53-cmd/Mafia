import Blocked from '../effects/BlockedA';
import HasAlibi from '../effects/HasAlibi';
import Herbed from '../effects/Herbed';
import { getEffectsRegistry } from '../effects/_RegistryEffects';
import Touched from '../effects/Touched';
import { switcher } from '../enums';
import Player from '../player';
import Action, { ExecutionContext } from './action';

export class LovelyTouch extends Action {
  constructor() {
    super(
      'Прикосновение Любовницы',
      'Приходит к игроку накладывая эффект Блокировки, "Пришел" и Алиби',
      1,
      new Set([Touched.name, Blocked.name, HasAlibi.name])
    );
  }

  override setEffects(target: Player[]): void {
    if (!this.parent) {
      throw new Error('Ошибка: Действие не привязано к роли.');
    }
    const role = this.parent;
    const registry = getEffectsRegistry();

    // Здесь предполагается, что this.effects хранит идентификаторы эффектов, например, "Blocked", "Healed", ...
    this.effects.forEach((effectKey) => {
      const EffectConstructor = registry.get(effectKey);
      if (!EffectConstructor) {
        throw new Error(`Эффект с ключом "${effectKey}" не найден в реестре.`);
      }
      const e = new EffectConstructor();
      target.forEach((player) => {
        if (player.hasSettedByByGivenRoleAndEffect(e, role)) {
          player.unsetEffectWithGivenRole(e, role);
        } else {
          player.setEffectWithGivenRole(e, role);
        }
      });
    });
  }

  override inExecute(target: Player[], context: ExecutionContext): void {
    const game = this.getGame();
    if (!game) {
      return;
    }
    target.forEach((player) => {
      if (player.hasSettedByByGivenRole(this.parent!)) {
        const p = [];
        p.push(player);
        this.setEffects(p);
        if (
          context.execNightRoles.size > 1 ||
          [...context.execNightRoles].some(([, count]) => count > 1)
        ) {
          game.appendToLastStatsString(switcher.cancel);
        }
        if (
          this.parent &&
          player.parent &&
          this.parent.priority !== player.parent.priority &&
          !Array.from(player.attributes).some((e) => e instanceof Herbed) &&
          player.parent.mutator === true
        ) {
          const pAction = player.parent.actions[0];
          const targets = pAction.prevTarget.map((n) => {
            return game.getPlayerByid(n)!;
          });
          if (this.dayCounter === pAction.dayCounter || !targets)
            pAction.execute(targets, context);
        }
      } else {
        if (
          this.parent &&
          player.parent &&
          this.parent.priority !== player.parent.priority &&
          !Array.from(player.attributes).some((e) => e instanceof Herbed) &&
          player.parent.mutator === true
        ) {
          const pAction = player.parent.actions[0];
          const targets = pAction.prevTarget.map((n) => {
            return game.getPlayerByid(n)!;
          });
          if (
            context.execNightRoles.size > 1 ||
            [...context.execNightRoles].some(([, count]) => count > 1)
          ) {
            game.appendToLastStatsString(switcher.install);
          }
          if (this.dayCounter === pAction.dayCounter || !targets)
            pAction.execute(targets, context);
        }
        if (!context.aborted) {
          if (
            (context.execNightRoles.size > 1 ||
              [...context.execNightRoles].some(([, count]) => count > 1)) &&
            player.parent!.mutator === false
          ) {
            game.appendToLastStatsString(switcher.install);
          }
          const p = [];
          p.push(player);
          this.setEffects(p);
        }
      }
    });
  }
}
export default LovelyTouch;
