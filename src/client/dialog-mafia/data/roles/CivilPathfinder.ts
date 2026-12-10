import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Pathfinder extends Role {
  constructor() {
    super(
      'Слідопит',
      37,
      [TimesOfDay.NIGHT],
      `Може вибрати одного городянина, щоб дізнатися, з ким він взаємодіяв.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/CheckPrevTargets').then(
      ({ default: CheckPrevTargets }) => {
        const k = new CheckPrevTargets();
        k.setParent(this);
        this.actions.push(k);
      }
    );
  }
}

export default Pathfinder;
