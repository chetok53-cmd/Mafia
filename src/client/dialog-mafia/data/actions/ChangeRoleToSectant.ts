import Action from './action';

import Player from '../player';
import Sectarian from '../roles/Sectarian';

export class ChangeRoleToSectant extends Action {
  constructor() {
    super(
      'Поменять роль',
      'Меняет роль выбранного игрока, на сектанта',
      1,
      new Set()
    );
  }

  override inExecute(target: Player[]): void {
    const game = this.getGame();
    if (game) {
      const newRole = game.roles.find((r) => {
        return r instanceof Sectarian;
      });

      if (!newRole) {
        throw new Error('Игровой сервис не доступен');
      }
      target.forEach((t) => {
        if (t.parent) {
          t.parent.removePlayer(t);
        }
        t.clearEffectsWithoutSetted();
        // Добавляем игрока в множество игроков новой роли
        newRole.addPlayer(t);
      });
    }
  }
}
export default ChangeRoleToSectant;
