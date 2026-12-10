import { Role } from '../roles/role';
import { TimesOfDay } from '../enums';
import Player from '../player';
import GameSVC from '../GameSVC';

export class Effect {
  name: string;

  settedBy: Set<number> = new Set();

  priority: number; // Приоритет

  activationTime: Set<TimesOfDay>;

  belongsToRole?: Role | null = null;

  parent?: Player;

  constructor(name: string, priority: number, activationTime: Set<TimesOfDay>) {
    this.name = name;
    this.priority = priority;
    this.activationTime = activationTime;
  }

  setSettedBy(actor: Role) {
    actor.players.forEach((player) => {
      this.settedBy.add(player.id);
    });
  }

  setParent(player: Player) {
    this.parent = player;
  }

  getGame(): GameSVC | undefined {
    return this.parent?.getGame();
  }

  removeSelf() {
    if (!this.parent) {
      throw new Error(`Эффект не установлен игроку`);
    }
    this.parent.removeEffect(this);
  }

  execute() {
    this.inExecute();
  }

  inExecute() {
    if (this.name) {
      // eslint-disable-next-line no-self-assign
      this.name = this.name;
    }
  }
}
export default Effect;
