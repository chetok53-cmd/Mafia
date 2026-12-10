import { ColorsOfRoles, Fractions, TimesOfDay } from '../enums';
import Role from './role';

export class Journalist extends Role {
  constructor() {
    super(
      'Журналiст',
      24,
      [TimesOfDay.NIGHT],
      `Може обрати двох містян, щоб дізнатися, чи відносяться вони до однієї фракції.`,
      [],
      ColorsOfRoles.RED,
      false,
      Fractions.CIVIL
    );
    import('../actions/CheckColorsOfTwo').then(
      ({ default: CheckColorsOfTwo }) => {
        const k = new CheckColorsOfTwo();
        k.setParent(this);
        this.actions.push(k);
      }
    );
  }
}

export default Journalist;
