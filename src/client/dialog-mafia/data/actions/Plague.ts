import Action from './action';
import Player from '../player';
import Plagued from '../effects/Plagued';
import { getEffectsRegistry } from '../effects/_RegistryEffects';
import Effect from '../effects/effect';
import GameSVC from '../GameSVC';

export class Plague extends Action {
  constructor() {
    super('Заразити', 'Заразити гравця чумой', 1, new Set([Plagued.name]));
  }

  override setEffects(target: Player[]) {
    const game = this.getGame();
    if (!this.parent || !game) {
      throw new Error('Ошибка: Действие не привязано к роли.');
    }
    const role = this.parent;
    const registry = getEffectsRegistry();

    // Здесь предполагается, что this.effects хранит идентификаторы эффектов, например, "Blocked", "Healed", ...
    this.effects.forEach((effectKey) => {
      const EffectConstructor: new (g: GameSVC) => Effect =
        registry.get(effectKey)!;
      if (!EffectConstructor) {
        throw new Error(`Эффект с ключом "${effectKey}" не найден в реестре.`);
      }
      target.forEach((player) => {
        // Создаем экземпляр эффекта и передаем роль (если метод setEffectWithGivenRole так устроен)
        player.setEffectWithGivenRole(new EffectConstructor(game), role);
      });
    });
  }

  override inExecute(target: Player[]): void {
    target.forEach((p) => {
      if (!(p.parent?.name === 'Чумний лікар')) {
        this.setEffects([p]);
      }
    });
  }
}
export default Plague;
