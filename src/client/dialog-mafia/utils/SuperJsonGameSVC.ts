import superjson from 'superjson';
import Player from '../data/player';
import GameSVC from '../data/GameSVC';

import '../data/actions/_SuperJsonRegisterActions';
import '../data/effects/_SuperJsonRegisterEffects';
import '../data/roles/_SuperJsonRegisterRoles';

superjson.registerClass(Player);
superjson.registerClass(GameSVC);
