import { switcher } from '../enums';
import Player from '../player';
import Action, { ExecutionContext } from './action';

export class StealAction extends Action {
  constructor() {
    super(
      'Крадіжка дії',
      'Крадіжка дії та застосування на іншого гравця',
      2,
      new Set()
    );
  }

  override inExecute(target: Player[], context: ExecutionContext): void {
    const game = this.getGame();
    const { parent } = this;

    if (!game || !parent || target.length < 2) {
      return;
    }

    const [target0, target1] = target;

    const parentAction = target0.parent?.actions[0];
    if (
      !parentAction ||
      parentAction.targetLimit !== 1 ||
      parentAction.returnable
    )
      return;

    // Создаём новый экземпляр такого же действия
    const ActionClass = parentAction.constructor as { new (): Action };
    const newAction = new ActionClass();

    newAction.setParent(parent);
    parent.actions[1] = newAction;

    const isMutator = parentAction.parent?.mutator === true;

    const isEffectSetByParentPlayers = [...target0.attributes].some((attr) =>
      [...attr.settedBy].some((setterId) =>
        [...parent.players].some((player) => player.id === setterId)
      )
    );

    if (isMutator) {
      this.parent!.mutator = true;
      parent.actions[1].execute([target[1]], context);
    } else if (isEffectSetByParentPlayers) {
      if (
        context.execNightRoles.size > 1 ||
        [...context.execNightRoles].some(([, count]) => count > 1)
      ) {
        game.appendToLastStatsString(switcher.cancel);
      }
      parent.players.forEach((p) => game.unsetEffectsWithGivenPlayer(p));
    } else {
      this.parent!.mutator = false;
      parent.actions[1].execute([target1], context);
    }
    parent.actions.pop();
  }
}
export default StealAction;
