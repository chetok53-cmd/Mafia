import Action from './action';
import Player from '../player';
import InLove from '../effects/InLove';

export class Love extends Action {
  constructor() {
    super('Полюбити', 'Оперувати обраного гравця', 1, new Set([InLove.name]));
  }

  override inExecute(target: Player[]): void {
    this.setEffects(target);
    const game = this.getGame();
    const pRole = this.parent!;
    if (!pRole || !game) return;
    pRole.activationTime = [];
    game.setSortedNightRoles();
  }
}
export default Love;
