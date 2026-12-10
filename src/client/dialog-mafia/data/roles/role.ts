/* eslint-disable no-use-before-define */
import GameSVC from '../GameSVC';
import { Action } from '../actions/action';
import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Player from '../player';

export class Role {
  constructor(
    public name: string,
    public priority: number,
    public activationTime: TimesOfDay[],
    public description: string,
    public actions: Action[],
    public color: ColorsOfRoles,
    public mutator: boolean,
    public fraction: Fractions,
    public belongsTo?: Role,
    public parent?: GameSVC,
    public players: Set<Player> = new Set<Player>()
  ) {
    this.name = name;
    this.priority = priority;
    this.activationTime = activationTime;
    this.description = description;
    this.actions = actions;
    this.color = color;
    this.belongsTo = belongsTo;
    this.parent = parent;
    this.mutator = mutator;
    this.fraction = fraction;

    // Привязываем действия к этой роли
    this.actions.forEach((action) => action.setParent(this));
    // Если задан родитель (игра), добавляем роль в неё
  }

  clearPlayers() {
    this.players = new Set<Player>();
  }

  addPlayerWithoutSettingEffects(player: Player) {
    if (this.belongsTo) {
      this.belongsTo.addPlayerWithoutSettingEffects(player);
    }
    player.setParent(this);
    this.players.add(player);
  }

  addPlayer(player: Player) {
    if (this.belongsTo) {
      this.belongsTo.addPlayer(player);
    }
    player.setParent(this);
    this.players.add(player);
  }

  removePlayer(player: Player) {
    if (this.belongsTo) {
      this.belongsTo.removePlayer(player);
    }
    this.players.delete(player);
    player.setParent(undefined);
  }

  setParent(game: GameSVC) {
    this.parent = game;
  }

  setBelongsto(role: Role) {
    this.belongsTo = role;
  }

  getGame(): GameSVC | undefined {
    return this.parent;
  }
}

export default Role;
