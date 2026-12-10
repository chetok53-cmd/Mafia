import Blocked from './BlockedA';
import BlockedToTalk from './BlockedToTalk';
import BlockedToVote from './BlockedToVote';
import BulletProof from './BulletProof';
import CancelDayVoting from './CancelDayVoting';
import Dead from './Dead';
import DeathMark from './DeathMark';
import DiscardPlagueOnDeath from './DiscardPlagueOnDeath';
import DoubleTurn from './doubleTurn';
import Effect from './effect';
import HasAlibi from './HasAlibi';
import Healed from './Healed';
import Herbed from './Herbed';
import Illusioned from './Illusioned';
import Immunity from './Immunity';
import InLove from './InLove';
import LuckyEffect from './LuckyEffect';
import Mirrored from './Mirrored';
import Operated from './Operated';
import Optimistic from './Optimistic';
import { Plagued } from './Plagued';
import Poisoned from './Poisoned';
import Reported from './Reported';
import Revengeful from './Revengeful';
import ReversedColor from './ReversedColor';
import RunOver from './RunOver';
import Saved from './Saved';
import SharingImmunity from './SharingImmunity';
import StolenVote from './StolenVote';
import Succession from './Succession';
import SurgicalBlock from './SurgicalBlocked';
import Testifying from './Testifying';
import Touched from './Touched';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let effectRegistry: Map<string, new (attrs?: any) => Effect> | null = null;

const initEffectRegistry = () => {
  if (!effectRegistry) {
    effectRegistry = new Map<string, new () => Effect>();
    effectRegistry.set(Blocked.name, Blocked);
    effectRegistry.set(Healed.name, Healed);
    effectRegistry.set(BlockedToVote.name, BlockedToVote);
    effectRegistry.set(Dead.name, Dead);
    effectRegistry.set(DoubleTurn.name, DoubleTurn);
    effectRegistry.set(Immunity.name, Immunity);
    effectRegistry.set(LuckyEffect.name, LuckyEffect);
    effectRegistry.set(Poisoned.name, Poisoned);
    effectRegistry.set(Revengeful.name, Revengeful);
    effectRegistry.set(ReversedColor.name, ReversedColor);
    effectRegistry.set(Saved.name, Saved);
    effectRegistry.set(StolenVote.name, StolenVote);
    effectRegistry.set(HasAlibi.name, HasAlibi);
    effectRegistry.set(Touched.name, Touched);
    effectRegistry.set(Succession.name, Succession);
    effectRegistry.set(BulletProof.name, BulletProof);
    effectRegistry.set(SurgicalBlock.name, SurgicalBlock);
    effectRegistry.set(BlockedToTalk.name, BlockedToTalk);
    effectRegistry.set(Operated.name, Operated);
    effectRegistry.set(Illusioned.name, Illusioned);
    effectRegistry.set(Mirrored.name, Mirrored);
    effectRegistry.set(Herbed.name, Herbed);
    effectRegistry.set(Optimistic.name, Optimistic);
    effectRegistry.set(RunOver.name, RunOver);
    effectRegistry.set(Plagued.name, Plagued);
    effectRegistry.set(Testifying.name, Testifying);
    effectRegistry.set(Reported.name, Reported);
    effectRegistry.set(DiscardPlagueOnDeath.name, DiscardPlagueOnDeath);
    effectRegistry.set(SharingImmunity.name, SharingImmunity);
    effectRegistry.set(DeathMark.name, DeathMark);
    effectRegistry.set(InLove.name, InLove);
    effectRegistry.set(CancelDayVoting.name, CancelDayVoting);
  }
};

export const getEffectsRegistry = () => {
  if (!effectRegistry) {
    initEffectRegistry();
  }
  return effectRegistry!;
};
