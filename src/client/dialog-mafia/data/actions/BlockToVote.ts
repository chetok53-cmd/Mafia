import BlockedToVote from '../effects/BlockedToVote';
import Player from '../player';
import Action from './action';

export class BlockToVote extends Action {
  constructor() {
    super(
      'Позбавлення голосу',
      'Забороняє голосувати вдень',
      1,
      new Set([BlockedToVote.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default BlockToVote;
