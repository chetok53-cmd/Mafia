/* eslint-disable no-restricted-syntax */
import Mirrored from '../effects/Mirrored';
import { getEffectsRegistry } from '../effects/_RegistryEffects';
import { switcher } from '../enums';
import Player from '../player';
import Role from '../roles/role';
import Action, { ExecutionContext } from './action';

export class Mirror extends Action {
  counter = 0;

  constructor() {
    super(
      'Поставити пастку',
      'Приходить до гравця накладаючи ефект Ловушка (Гравець відображатиме всі дії проти нього)',
      1,
      new Set([Mirrored.name])
    );
  }

  // eslint-disable-next-line class-methods-use-this
  override isMirror(): boolean {
    return true;
  }

  override setEffects(target: Player[], context?: ExecutionContext): void {
    const game = this.getGame();
    if (!this.parent || !game) {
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
          if (
            context!.execNightRoles.size > 1 ||
            [...context!.execNightRoles].some(([, count]) => count > 1)
          ) {
            game.appendToLastStatsString(switcher.cancel);
          }
          player.unsetEffectWithGivenRole(e, role);
        } else {
          if (
            context!.execNightRoles.size > 1 ||
            [...context!.execNightRoles].some(([, count]) => count > 1)
          ) {
            game.appendToLastStatsString(switcher.install);
          }
          player.setEffectWithGivenRole(e, role);
        }
      });
    });
  }

  override inExecute(target: Player[], context: ExecutionContext): void {
    if (this.counter === 2) {
      return;
    }
    const game = this.getGame();
    if (!game) {
      return;
    }

    if (
      target.every((p) =>
        [...p.attributes].some(
          (e) =>
            e instanceof Mirrored &&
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
      this.setEffects(target, context);
      return;
    }
    // 1) Сначала применяем свои эффекты к исходным target:
    this.setEffects(target, context);
    if (context.recursiveProcess === false) {
      context.recursiveProcess = true;

      // 2) Собираем ВСЕ роли, действие [0] которых за текущий день (dayCounter)
      //    ссылалось на любого из игроков в 'target', а потом рекурсивно всё это расширяем.
      const visited = new Set<Role>(); // чтобы не обрабатывать одну роль дважды
      const collected: Role[] = []; // в этот массив запишем все найденные роли

      // Рекурсивная функция, которая:
      // - принимает массив игроков (Player[])
      // - ищет все роли r, у которых r.actions[0].prevTarget.includes(id) для любого из
      //   этих игроков, и r.actions[0].dayCounter === game.dayCounter, и r.actions[0] !== this
      // - добавляет каждую такую роль в collected + visited
      // - для каждой найденной роли достаёт её prevTarget, переводит в Player[],
      //   и **рекурсивно** вызывает себя с этим новым списком игроков.
      const collectReverseRoles = (players: Player[]) => {
        for (const p of players) {
          // Проходим по всем ролям в игре:
          for (const r of game.roles) {
            const action = r.actions[0];
            const AlreadyInContext = context.execNightRoles.has(
              action?.parent?.name ?? ''
            );
            if (
              !!action &&
              action.dayCounter === game.dayCounter &&
              action.prevTarget.includes(p.id) &&
              !AlreadyInContext &&
              !visited.has(r)
            ) {
              visited.add(r);
              collected.push(r);
              // Для каждой роли r сначала убираем все эффекты у её участников:
              r.players.forEach((pl) => game.unsetEffectsWithGivenPlayer(pl));

              // Получаем список Player для prevTarget этой роли:
              const nextPlayers: Player[] = Array.from(r.players);
              // Рекурсивно ищем дальше «кто нацеливался уже на этих игроков»
              if (nextPlayers.length > 0) {
                collectReverseRoles(nextPlayers);
              }
            }
          }
        }
      };

      // Запускаем сбор с начальных целей:
      collectReverseRoles(target);

      // 3) Теперь у нас в collected лежит весь «дерево» ролей (уровень за уровнем),
      //    которые в этот же день цепочкой ссылались друг на друга через prevTarget.
      //    Сортируем по priority и по порядку исполняем:
      collected.forEach((r) => {
        // Потом достаём тех игроков, на которых r.actions[0] изначально ссылался
        // и запускаем у r.actions[0] execute на этих игроках:
        const prevTargets = r.actions[0].prevTarget
          .map((nid) => game.getPlayerByid(nid))
          .filter((pl): pl is Player => pl !== undefined);
        r.actions[0].execute(prevTargets, context);
      });
      if (context.execNightRoles.size === 1) {
        this.counter += 1;
      }
      context.recursiveProcess = false;
    }
  }
}
export default Mirror;
