import Blocked from '../effects/BlockedA';
import Action from './action';

export class Sabotage extends Action {
  sabotaged = false;

  constructor() {
    super(
      'Саботувати',
      'Накидає блок усім на одну ніч',
      0,
      new Set([Blocked.name])
    );
  }

  override inExecute(): void {
    if (this.sabotaged === false) {
      const game = this.getGame();
      if (!game) {
        return;
      }
      const players = game
        .getAllAlivePlayers()
        .filter((p) => !Array.from(this.parent!.players).includes(p));
      this.setEffects(players);
      this.sabotaged = true;
    }
  }
}
export default Sabotage;
