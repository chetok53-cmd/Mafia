import Blocked from '../effects/BlockedA';
import SurgicalBlocked from '../effects/SurgicalBlocked';
import Herbed from '../effects/Herbed';
import { getEffectsRegistry } from '../effects/_RegistryEffects';
import { switcher } from '../enums';
import Player from '../player';
import Action, { ExecutionContext } from './action';

export class InstantRemoveNegEffects extends Action {
  constructor() {
    super('Лікувати', 'Прибрати негативні ефекти', 1, new Set([Herbed.name]));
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
    if (!this.parent) {
      throw new Error(`Не установлена роль исполнения`);
    }
    const game = this.getGame();
    if (!game) {
      return;
    }
    if (
      target.every((p) =>
        [...p.attributes].some(
          (e) =>
            e instanceof Herbed &&
            (p.hasSettedByByGivenRole(this.parent!) === false ||
              e.settedBy.size > this.parent!.players.size)
        )
      )
    ) {
      if (
        context.execNightRoles.size > 1 ||
        [...context.execNightRoles].some(([, count]) => count > 1)
      ) {
        game.appendToLastStatsString(switcher.install);
      }
      this.setEffects(target);
      return;
    }
    this.setEffects(target);
    target.forEach((player) => {
      const pAttributes = Array.from(player.attributes);
      if (
        (pAttributes.some((e) => e instanceof Blocked) ||
          pAttributes.some((e) => e instanceof SurgicalBlocked)) &&
        player.hasSettedByByGivenRole(this.parent!)
      ) {
        if (
          this.parent &&
          player.parent &&
          this.parent.priority !== player.parent.priority &&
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
      } else if (
        (pAttributes.some((e) => e instanceof Blocked) ||
          pAttributes.some((e) => e instanceof SurgicalBlocked)) &&
        !pAttributes.some((e) => e instanceof Herbed)
      ) {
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
          player.parent.mutator === true
        ) {
          const pAction = player.parent.actions[0];
          const targets = pAction.prevTarget.map((n) => {
            return game.getPlayerByid(n)!;
          });
          if (this.dayCounter === pAction.dayCounter || !targets)
            pAction.execute(targets, context);
        }
        this.setEffects(p);
      }
    });
  }
}

export default InstantRemoveNegEffects;
