import Player from '../player';
import Agent from '../roles/CivilAgent';
import Detective from '../roles/CivilDetective';
import Investigator from '../roles/CivilInvestigator';
import Journalist from '../roles/CivilJournalist';
import MafiaBoss from '../roles/MafiaBoss';
import Priest from '../roles/CivilPriest';
import Action from './action';
import YakuzaBoss from '../roles/YakuzaBoss';

export class DonCheck extends Action {
  constructor() {
    super(
      'Перевірити гравця',
      'Шукати Детектива, Журналіста, Слідчого чи Священика',
      1,
      new Set(),
      true
    );
  }

  override inExecute(target: Player[]): boolean {
    if (!this.parent) {
      throw new Error(`Нету роли от которой производится действие`);
    }
    const role = target[0].parent;
    const isRoles =
      role instanceof Detective ||
      role instanceof Journalist ||
      role instanceof Priest ||
      role instanceof Investigator ||
      role instanceof Agent ||
      role instanceof YakuzaBoss ||
      role instanceof MafiaBoss;

    return isRoles;
  }
}
export default DonCheck;
