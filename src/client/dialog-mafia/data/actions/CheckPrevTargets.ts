import Player from '../player';
import Action from './action';

export class CheckPrevTargets extends Action {
  constructor() {
    super(
      'Перевірити гравця',
      'Перевірити з ким взаємодіяв гравець',
      1,
      new Set(),
      true
    );
  }

  override inExecute(target: Player[]): Player[] {
    const [player] = target;
    const game = this.getGame();
    if (!game || !player.parent) {
      throw new Error('Без игры не работает');
    }
    if (player.parent.actions.length > 0) {
      const doneAction = player.parent.actions.find(
        (a) => a.dayCounter === game.dayCounter
      );
      if (doneAction) {
        return doneAction.prevTarget.map((id) => game.getPlayerByid(id)!);
      }
    }
    if (player.parent.belongsTo && player.parent.belongsTo.actions.length > 0) {
      const bAction = player.parent.belongsTo.actions.find(
        (a) => a.dayCounter === game.dayCounter
      );
      if (bAction) {
        return bAction.prevTarget.map((id) => game.getPlayerByid(id)!);
      }
    }
    return [];
  }
}
export default CheckPrevTargets;
