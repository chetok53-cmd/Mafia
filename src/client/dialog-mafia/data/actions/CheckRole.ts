import Player from '../player';
import Action from './action';

export class CheckRole extends Action {
  constructor() {
    super('Перевірити гравця', 'Показывает роль игрока', 1, new Set(), true);
  }

  override inExecute(target: Player[]): string {
    if (!this.parent) {
      throw new Error(`Нету роли от которой производится действие`);
    }
    return target[0].parent!.name;
  }
}
export default CheckRole;
