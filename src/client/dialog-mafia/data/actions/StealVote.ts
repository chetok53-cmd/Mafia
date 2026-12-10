import StolenVote from '../effects/StolenVote';
import Player from '../player';
import Action from './action';

export class StealVote extends Action {
  constructor() {
    super(
      'Крадіжка голосу',
      'Крадіжка голосу гравця',
      1,
      new Set([StolenVote.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default StealVote;
