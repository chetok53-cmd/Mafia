import { Effect } from './effect';

export class SurgicalBlocked extends Effect {
  constructor() {
    super('Хірургічний блок', 104, new Set());
  }
}
export default SurgicalBlocked;
