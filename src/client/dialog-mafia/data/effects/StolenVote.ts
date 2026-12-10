import { Immunity } from './Immunity';
import { AliveStatus, TimesOfDay } from '../enums';
import { Effect } from './effect';

export class StolenVote extends Effect {
  constructor() {
    super(
      'Вкрадений голос',
      6,
      new Set([TimesOfDay.MORNING, TimesOfDay.EVENING])
    );
  }

  override inExecute() {
    const game = this.getGame();
    const gamesTime = game?.getCurrentTime();
    if (gamesTime === TimesOfDay.MORNING) {
      const player = this.parent;
      const immunityEffect = [...player!.attributes].some(
        (e) => e instanceof Immunity
      );
      const actors = this.settedBy;
      if (
        player &&
        player.votes > 0 &&
        (player.status === AliveStatus.ALIVE || immunityEffect) &&
        actors &&
        actors.size > 0
      ) {
        actors.forEach((id) => {
          const a = game?.getPlayerByid(id);
          const actorsImmunityEffect = [...a!.attributes].some(
            (e) => e instanceof Immunity
          );
          if (
            (a!.status === AliveStatus.ALIVE || actorsImmunityEffect) &&
            player.votes > 0
          ) {
            a!.incrementVotes();
            player.decrementVotes();
          }
        });
      }
    } else {
      this.removeSelf();
    }
  }
}
export default StolenVote;
