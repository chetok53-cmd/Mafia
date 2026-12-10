import BlockedToTalk from '../effects/BlockedToTalk';
import Player from '../player';
import Action from './action';

export class BlockToTalk extends Action {
  constructor() {
    super(
      'Мовчанка',
      'Забороняє говорити вдень',
      1,
      new Set([BlockedToTalk.name])
    );
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
  }
}
export default BlockToTalk;
