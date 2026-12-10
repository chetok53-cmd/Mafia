import Action from './action';
import Player from '../player';
import StolenVote from '../effects/StolenVote';

export class InstantVote extends Action {
  constructor() {
    super('Голосувати', 'Голосує в обраного гравця(ів)', 1, new Set());
  }

  override inExecute(target: Player[]): void {
    const game = this.getGame();
    if (!game) {
      throw new Error('Не установлена игра');
    }
    if (!this.parent) {
      throw new Error(`Не установлена роль исполнения`);
    }
    this.parent.players.forEach((p) => {
      const isStolen = [...p.attributes].some((e) => e instanceof StolenVote);
      if (isStolen) return;
      if (p.votes === 1) {
        p.vote(target[0], 1);
        p.setVotes(0);
      }
    });
  }
}
export default InstantVote;
