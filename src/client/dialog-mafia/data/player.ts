import GameSVC from './GameSVC';
import { Effect } from './effects/effect';
import { AliveStatus, Fractions } from './enums';
import Agent from './roles/CivilAgent';
import Leader from './roles/CivilLeader';
import { Role } from './roles/role';

export class Player {
  id: number; // Уникальный идентификатор игрока

  name: string;

  nickname: string;

  fouls: number = 0;

  warns: number = 0;

  status: AliveStatus = AliveStatus.ALIVE;

  attributes: Set<Effect> = new Set();

  votes: number = 1;

  executed: boolean = false;

  parent?: Role;

  constructor(id: number, name: string, nickname: string) {
    this.id = id;
    this.name = name;
    this.nickname = nickname;
  }

  setExecuted(e: boolean) {
    this.executed = e;
    this.getGame()?.notify();
  }

  vote(target: Player, d?: number) {
    const game = this.getGame();
    if (
      game &&
      this.parent instanceof Leader &&
      this === target &&
      this.votes === 2
    ) {
      game.addVotes(this, 1);
      return;
    }
    if (
      game &&
      this.parent instanceof Agent &&
      this.votes === 1 &&
      target.parent?.fraction === Fractions.MAFIA
    ) {
      game.addVotes(target, 2);
      return;
    }
    if (game) {
      game.addVotes(target, this.votes, d);
    }
  }

  giveFoul() {
    if (this.fouls < 3) {
      this.fouls += 1;
    }
    this.getGame()?.notify();
  }

  removeFoul() {
    if (this.fouls > 0) {
      this.fouls -= 1;
    }
    this.getGame()?.notify();
  }

  giveWarn() {
    if (this.warns < 2) {
      this.warns += 1;
    } else {
      this.giveFoul();
      this.warns = 0;
    }
    this.getGame()?.notify();
  }

  removeWarn() {
    if (this.warns > 0) {
      this.warns -= 1;
    }
    this.getGame()?.notify();
  }

  clearEffects() {
    this.attributes.forEach((e) => {
      this.removeEffect(e);
    });
    this.getGame()?.notify();
  }

  clearEffectsWithoutSetted() {
    this.attributes.forEach((e) => {
      if (e.settedBy.size === 0) {
        this.removeEffect(e);
      }
    });
    this.getGame()?.notify();
  }

  removeEffect(e: Effect) {
    this.attributes.delete(e);
    this.getGame()?.notify();
  }

  removeEffectByName(effectname: string) {
    const existingEffect = Array.from(this.attributes).find(
      (e) => e.constructor.name === effectname
    );
    if (existingEffect) {
      this.removeEffect(existingEffect);
    }
    this.getGame()?.notify();
  }

  incrementVotes() {
    this.votes += 1;
    this.getGame()?.notify();
  }

  decrementVotes() {
    if (this.votes === 0) {
      return;
    }
    this.votes -= 1;
    this.getGame()?.notify();
  }

  setVotes(votes: number) {
    this.votes = votes;
    this.getGame()?.notify();
  }

  setEffect(effect: Effect) {
    const existingEffect = Array.from(this.attributes).find(
      (e) => e.name === effect.name
    );
    if (existingEffect) {
      effect.setParent(this);
    } else {
      effect.setParent(this);
      this.attributes.add(effect);
    }
    this.getGame()?.notify();
  }

  setEffectWithGivenRole(effect: Effect, actor: Role) {
    const existingEffect = Array.from(this.attributes).find(
      (e) => e.name === effect.name
    );
    if (existingEffect) {
      existingEffect.setSettedBy(actor);
    } else {
      effect.setParent(this);
      effect.setSettedBy(actor);
      this.attributes.add(effect);
    }
    this.getGame()?.notify();
  }

  unsetEffectWithGivenRole(effect: Effect, actor: Role) {
    const existingEffect = Array.from(this.attributes).find(
      (e) => e.name === effect.name
    );
    if (existingEffect) {
      actor.players.forEach((target) => {
        if (existingEffect.settedBy.has(target.id)) {
          existingEffect.settedBy.delete(target.id);
          if (existingEffect.settedBy.size === 0) {
            this.removeEffect(existingEffect);
          }
        }
      });
    }
    this.getGame()?.notify();
  }

  unsetEffectstWithGivenRole(actor: Role) {
    this.attributes.forEach((e) => {
      actor.players.forEach((target) => {
        if (e.settedBy.has(target.id)) {
          e.settedBy.delete(target.id);
          if (e.settedBy.size === 0) {
            this.removeEffect(e);
          }
        }
      });
    });
    this.getGame()?.notify();
  }

  hasSettedByByGivenRoleAndEffect(effect: Effect, actor: Role): boolean {
    const existingEffect = [...this.attributes].find(
      (e) => e.name === effect.name
    );
    if (existingEffect) {
      return [...existingEffect.settedBy].some((id) =>
        [...actor.players].some((p) => p.id === id)
      );
    }
    return false;
  }

  hasSettedByByGivenRole(actor: Role): boolean {
    return Array.from(this.attributes).some((e) =>
      Array.from(e.settedBy).some((id) =>
        Array.from(actor.players).some((p) => p.id === id)
      )
    );
  }

  setStatus(status: AliveStatus) {
    this.status = status;
    this.getGame()?.notify();
  }

  setParent(role?: Role) {
    this.parent = role;
  }

  getGame(): GameSVC | undefined {
    return this.parent?.getGame();
  }
}

export default Player;
