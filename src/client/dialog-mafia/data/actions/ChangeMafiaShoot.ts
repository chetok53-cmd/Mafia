import Action from './action';
import Player from '../player';
import Dead from '../effects/Dead';

export class ChangeMafiaShoot extends Action {
  constructor() {
    super('Міняти мета', 'Змінює мету мафії', 1, new Set([]));
  }

  override inExecute(target: Player[]): void {
    const game = this.getGame();
    const player = target[0];
    if (!game) {
      console.error('No game!');
      return;
    }
    const mafia = game.getRoleByName('Мафiя');
    const playerWithDeadEffect = game
      .getAllAlivePlayers()
      .find((p) =>
        [...p.attributes].find(
          (e) =>
            e instanceof Dead &&
            [...e.settedBy].some((id) =>
              [...mafia.players].some((mP) => mP.id === id)
            )
        )
      );
    if (playerWithDeadEffect) {
      const deadEffect = [...playerWithDeadEffect.attributes].find(
        (e) => e instanceof Dead
      );
      if (deadEffect) {
        playerWithDeadEffect.unsetEffectWithGivenRole(deadEffect, mafia);
        mafia.actions[0].execute([player]);
      }
    }
  }
}
export default ChangeMafiaShoot;
