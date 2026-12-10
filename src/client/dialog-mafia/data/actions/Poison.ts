import Poisoned from '../effects/Poisoned';
import Player from '../player';
import Lover from '../roles/CivilLover';
import Action from './action';

export class Poison extends Action {
  constructor() {
    super(
      'Отравляет игрока',
      'Игрок умрет после голосования',
      1,
      new Set([Poisoned.name])
    );
  }

  override inExecute(target: Player[]): void {
    const loverIds = new Set<number>();

    target.forEach((p) => {
      p.attributes.forEach((e) => {
        const loverId = Array.from(e.settedBy).find(
          (id) => this.getGame()?.getPlayerByid(id)?.parent instanceof Lover
        );
        if (loverId) loverIds.add(loverId);
      });
    });

    // Преобразуем в массив и применяем `setEffects`
    const lovers = Array.from(loverIds)
      .map((id) => this.getGame()?.getPlayerByid(id))
      .filter((lover): lover is Player => lover !== undefined); // Фильтруем `undefined`

    if (lovers.length) {
      this.setEffects(lovers);
    }

    this.setEffects(target);
  }
}
export default Poison;
