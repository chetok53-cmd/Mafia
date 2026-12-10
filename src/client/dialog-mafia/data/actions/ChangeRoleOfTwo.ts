import Action from './action';

import Player from '../player';

export class ChangeRoleOfTwo extends Action {
  constructor() {
    super('Поміняти ролями', 'Змінює 2 гравцям ролі місцями', 2, new Set());
  }

  override inExecute(target: Player[]): void {
    const game = this.getGame();
    const target0 = target[0];
    const role0 = target0.parent;
    const target1 = target[1];
    const role1 = target1.parent;
    if (!game || !role0 || !role1 || target.length < 2) {
      return;
    }
    role0.removePlayer(target0);
    role1.removePlayer(target1);
    role0.addPlayer(target1);
    role1.addPlayer(target0);
  }
}
export default ChangeRoleOfTwo;
