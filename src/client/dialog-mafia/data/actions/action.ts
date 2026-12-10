import GameSVC from '../GameSVC';
import Blocked from '../effects/BlockedA';
import Herbed from '../effects/Herbed';
import Illusioned from '../effects/Illusioned';
import Mirrored from '../effects/Mirrored';
import { getEffectsRegistry } from '../effects/_RegistryEffects';
import SurgicalBlocked from '../effects/SurgicalBlocked';
import { AliveStatus } from '../enums';
import Player from '../player';
import { Role } from '../roles/role';
import Effect from '../effects/effect';
import Plagued from '../effects/Plagued';

export interface ExecutionContext {
  aborted: boolean;
  execNightRoles: Map<string, number>;
  recursiveProcess: boolean;
}

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}
export class Action {
  name: string;

  description: string;

  targetLimit: number;

  effects: Set<string>;

  parent?: Role; // Эффекты которые будут наложены на цель.

  dayCounter: number = 0;

  prevTarget: number[] = [];

  returnable: boolean = false;

  executed: boolean = false;

  constructor(
    name: string,
    description: string,
    targetLimit: number,
    effects: Set<string>,
    returnable?: boolean,
    executed?: boolean
  ) {
    this.name = name;
    this.description = description;
    this.targetLimit = targetLimit;
    this.effects = effects;
    if (returnable !== undefined) {
      this.returnable = returnable;
    }
    if (executed !== undefined) {
      this.executed = executed;
    }
  }

  // eslint-disable-next-line class-methods-use-this
  isIllusion(): boolean {
    return false;
  }

  // eslint-disable-next-line class-methods-use-this
  isMirror(): boolean {
    return false;
  }

  setParent(role: Role) {
    this.parent = role;
  }

  getGame(): GameSVC | undefined {
    return this.parent?.getGame();
  }

  setPrevTarget(n: number[]) {
    this.prevTarget = n;
  }

  setEffects(target: Player[]) {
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
      target.forEach((player) => {
        // Создаем экземпляр эффекта и передаем роль (если метод setEffectWithGivenRole так устроен)
        player.setEffectWithGivenRole(new EffectConstructor(), role);
      });
    });
  }

  hasSelfBlocked(): boolean {
    // Проверяем, что это действие действительно навешивает эффект Blocked
    if (!this.effects.has(Blocked.name) || !this.parent) {
      return false;
    }
    const role = this.parent;

    // Ищем игрока этой роли, который был заблокирован кем-то из этой же роли
    return Array.from(role.players).some((player) =>
      Array.from(player.attributes).some((attr) => {
        if (attr instanceof Blocked) {
          // Среди ID, кто поставил блок, должен быть кто-то из той же роли
          return Array.from(attr.settedBy).some((setterId) =>
            Array.from(role.players).some((rp) => rp.id === setterId)
          );
        }
        return false;
      })
    );
  }

  execute(
    target: Player[],
    context: ExecutionContext = {
      aborted: false,
      execNightRoles: new Map(),
      recursiveProcess: false,
    }
  ): ReturnType<Action['inExecute']> {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error('Ошибка: Действие не привязано к роли.');
    }
    let strs = '';
    this.dayCounter = game.dayCounter;
    const roleName = this.parent.name;

    if (
      context.execNightRoles.has(roleName) &&
      context.execNightRoles.get(roleName) === 3
    ) {
      context.execNightRoles.forEach((n, r) => {
        if (n > 1) {
          game
            .getRoleByName(r)
            .players.forEach((p) =>
              p.unsetEffectstWithGivenRole(game.getRoleByName(r))
            );
        }
      });
      strs = `[color:red][${[...context.execNightRoles].map(
        ([s]) => ` ${s}`
      )} ] створили циклічність -> дії цих ролей скасовані[/color]`;
      game.appendStats(strs);
      context.aborted = true;
      const retVoid = (): void => {};
      return retVoid as unknown as ReturnType<Action['inExecute']>;
    }
    if (context.execNightRoles.has(roleName)) {
      const count = context.execNightRoles.get(roleName)!;
      context.execNightRoles.set(roleName, count + 1);
      strs = `[color:red]!ПЕРЕРАХУНОК![/color] `;
    } else {
      context.execNightRoles.set(roleName, 1);
      if (context.execNightRoles.size > 1) {
        strs = `[color:red]!ПЕРЕРАХУНОК![/color] `;
      }
    }

    if (!this.returnable || this.executed === true) {
      this.prevTarget = target.map((p) => p.id);
    }
    if (
      Array.from(this.parent.players).some((p) => {
        const attrs = Array.from(p.attributes);
        return (
          attrs.some((e) => e instanceof Blocked) &&
          !attrs.some((e) => e instanceof Herbed) &&
          !this.hasSelfBlocked()
        );
      })
    ) {
      strs += `${this.parent.name} не виконала дії – заблоковано`;
      if (!this.returnable || this.executed === true) game.appendStats(strs);
      const retVoid = (): void => {};
      return retVoid as unknown as ReturnType<Action['inExecute']>;
    }
    const livingPlayers = Array.from(this.parent.players).filter(
      (p) => p.status === AliveStatus.ALIVE
    );

    if (
      livingPlayers.length > 0 &&
      livingPlayers.every((p) =>
        [...p.attributes].some((e) => e instanceof Illusioned)
      )
    ) {
      strs += `${this.parent.name} не виконала дії – поза грою на ніч`;
      if (!this.returnable || this.executed === true) game.appendStats(strs);
      const retVoid = (): void => {};
      return retVoid as unknown as ReturnType<Action['inExecute']>;
    }
    if (
      livingPlayers.length > 0 &&
      livingPlayers.every((p) => {
        const effects = [...p.attributes];
        const isBlocked = effects.some((e) => e instanceof SurgicalBlocked);
        const isHerbed = effects.some((e) => e instanceof Herbed);
        return isBlocked && !isHerbed;
      })
    ) {
      strs += `${this.parent.name} не виконала дії – втратив свої здібності`;
      if (!this.returnable || this.executed === true) {
        game.appendStats(strs);
      }
      const retVoid = (): void => {};
      return retVoid as unknown as ReturnType<Action['inExecute']>;
    }
    const hasMirrorOrIllusion = target.some((p) =>
      Array.from(p.attributes).some(
        (e) => e instanceof Mirrored || e instanceof Illusioned
      )
    );
    const newListOfPlayers: Set<Player> = new Set();
    strs += `${this.parent.name} спробувала чи виконала дію: ${
      this.name
    } -> [color:${hasMirrorOrIllusion ? `yellow` : `green`}][${target.map(
      (p) => {
        return ` #${p.id} ${p.nickname}`;
      }
    )} ][/color] `;
    if (hasMirrorOrIllusion) {
      strs += `з урахуванням пасток чи ілюзій `;
      let mirroredAdded = false;

      target.forEach((p) => {
        const pAttributes = Array.from(p.attributes);
        const isMirrored = pAttributes.some((e) => e instanceof Mirrored);
        const isIllusioned = pAttributes.some((e) => e instanceof Illusioned);

        if (isIllusioned) {
          let iFlag = false;
          const rolePlayers = Array.from(this.parent!.players, (pl) => pl.id);
          const illusionAttrPlrs = Array.from(
            pAttributes.find((e) => e instanceof Illusioned)!.settedBy
          );
          iFlag = rolePlayers.some((id) =>
            illusionAttrPlrs.some((i) => i === id)
          );
          if (this.parent!.priority < 4) {
            iFlag = true;
          }
          if (iFlag === false && this.isIllusion() === false) {
            return;
          }
        }

        if (isMirrored) {
          let mFlag = false;
          const rolePlayers = Array.from(this.parent!.players, (pl) => pl.id);
          const mirrorAttrPlrs = Array.from(
            pAttributes.find((e) => e instanceof Mirrored)!.settedBy
          );
          mFlag = rolePlayers.some((id) =>
            mirrorAttrPlrs.some((i) => i === id)
          );

          if (!mirroredAdded && mFlag === false && this.isMirror() === false) {
            if (this.parent!.players.size > 1) {
              const randomPlayer = getRandomElement([...this.parent!.players]);
              const plAttributes = Array.from(randomPlayer.attributes);
              const plIsIllusioned = plAttributes.some(
                (e) => e instanceof Illusioned
              );
              if (!plIsIllusioned) {
                newListOfPlayers.add(randomPlayer);
              }
            } else {
              this.parent!.players.forEach((pl) => {
                const plAttributes = Array.from(pl.attributes);
                const plIsIllusioned = plAttributes.some(
                  (e) => e instanceof Illusioned
                );
                if (!plIsIllusioned) {
                  newListOfPlayers.add(pl);
                }
              });
            }
            mirroredAdded = true;
          } else if (mFlag === true || this.isMirror() === true) {
            newListOfPlayers.add(p);
          }
        } else {
          newListOfPlayers.add(p);
        }
      });
      strs += `-> [color:green][${[...newListOfPlayers].map((p) => {
        return ` #${p.id} ${p.nickname}`;
      })} ][/color] `;
    } else {
      target.forEach((p) => newListOfPlayers.add(p));
    }
    if (
      (this.returnable === true && this.executed === true) ||
      (this.returnable === false && this.parent.name !== 'Саботажник')
    ) {
      if (
        [...this.parent.players].some((p) =>
          [...p.attributes].some(
            (e) => e instanceof Plagued && e.installingDay !== game.dayCounter
          )
        )
      ) {
        const newTargets = [...newListOfPlayers];
        newTargets.forEach((p) => {
          if (!(p.parent?.name === 'Чумний лікар')) {
            const playersPlagueEffect = [...p.attributes].find(
              (e) => e instanceof Plagued
            );
            if (!playersPlagueEffect) {
              const PlaguedConstruct: new (g: GameSVC) => Effect =
                getEffectsRegistry().get(Plagued.name)!;
              p.setEffectWithGivenRole(
                new PlaguedConstruct(game),
                this.parent!
              );
            } else if (
              playersPlagueEffect instanceof Plagued &&
              playersPlagueEffect.installingDay === game.dayCounter
            ) {
              const parentPlayerIds = new Set(
                [...this.parent!.players].map((pl) => pl.id)
              );
              const onlySettedByThisParent = [
                ...playersPlagueEffect.settedBy,
              ].every((id) => parentPlayerIds.has(id));
              if (onlySettedByThisParent) {
                p.removeEffect(playersPlagueEffect);
              } else {
                parentPlayerIds.forEach((pid) =>
                  playersPlagueEffect.settedBy.delete(pid)
                );
              }
            }
          }
        });
      }
    }
    if (!this.returnable || this.executed === true) game.appendStats(strs);
    return this.inExecute(Array.from(newListOfPlayers), context) as ReturnType<
      Action['inExecute']
    >;
  }

  inExecute(target: Player[], context: ExecutionContext): void {
    if (!this.parent) {
      throw new Error(
        `Ошибка: Действие не привязано к роли. ${target}, ${context}`
      );
    }
  } // Функция, выполняющая действие над игроком
}
export default Action;
