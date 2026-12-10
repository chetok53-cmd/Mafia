import React, { useEffect } from 'react';
import SuperJson from 'superjson';
import PlayerSettings from './PlayerSettings';
import Player from '../data/player';
import Role from '../data/roles/role';
import RoleSelection from './RoleSetup/RoleSetup';
import GameSVC from '../data/GameSVC';
import Game from './Game';
import {
  getLatestGameState,
  undoGameState,
} from '../utils/LocalStorageGameSVCSaver';
import { getRoleRegistry } from '../data/roles/_RegistryRoles';
import { DateWithGamesMetadata } from '../data/GameWithPlayers';
import { serverFunctions } from '../../utils/serverFunctions';

const ROLESSAVE = 'ROLES';
const CURRENTSTEP = 'CURRENTSTEP';
const PLAYERSAVE = 'PLAYERS';
const VERSION = 'VERSION';
const GAMESTATE = 'gameStates';

const App = () => {
  const roleRegistry = getRoleRegistry();
  const [dateswithGamesMetadata, setDatesWithGamesMetadata] = React.useState<
    DateWithGamesMetadata[]
  >([]);
  const [step, setStep] = React.useState(1);
  const [gameState, setGameState] = React.useState<GameSVC | null>(null);
  const [players, setPlayers] = React.useState<(Player | null)[]>(
    Array(15).fill(null)
  );
  const [roles, setRoles] = React.useState<Role[]>([]);
  useEffect(() => {
    const localVersion = localStorage.getItem(VERSION);
    serverFunctions.getVersion().then((v) => {
      console.log(v, localVersion);
      if (localVersion !== v) {
        localStorage.setItem(VERSION, v);
        localStorage.removeItem(CURRENTSTEP);
        localStorage.removeItem(PLAYERSAVE);
        localStorage.removeItem(ROLESSAVE);
        localStorage.removeItem(GAMESTATE);
        setStep(1);
        setPlayers(Array(15).fill(null));
        setRoles([]);
        setGameState(null);
      }
    });
    const cs = localStorage.getItem(CURRENTSTEP);
    if (cs) {
      setStep(SuperJson.parse(cs));
    }
    const ps = localStorage.getItem(PLAYERSAVE);
    if (ps) {
      setPlayers(SuperJson.parse(ps));
    }
    const saved = localStorage.getItem(ROLESSAVE);
    if (saved) {
      try {
        const parsed = SuperJson.parse<Role[]>(saved);
        parsed.forEach((r, _, rs) => {
          const registryRole = roleRegistry.get(r.name);
          const depRole = rs.find(
            (rss) => rss.name === registryRole?.rolexmpl.belongsTo?.name
          );
          r.actions.forEach((a) => {
            a.setParent(r);
          });

          const tempPlrs: Player[] = [];
          [...r.players].forEach((p) => {
            if (p == null) {
              r.players.delete(p);
            }
          });
          if (depRole) {
            r.setBelongsto(depRole);
            [...r.belongsTo!.players].forEach((p) => {
              if (p == null) {
                r.belongsTo!.players.delete(p);
              }
            });
            r.belongsTo!.players.forEach((p) => {
              if (
                p.parent?.name === r.name ||
                [...r.players].some((ep) => ep.nickname === p.nickname)
              ) {
                tempPlrs.push(p);
              }
            });
            tempPlrs.forEach((tmp) => {
              const playersTodelete = [...r.belongsTo!.players].filter(
                (oldP) => oldP.nickname === tmp.nickname
              );
              if (playersTodelete.length > 0) {
                playersTodelete.forEach((pls) =>
                  r.belongsTo!.removePlayer(pls)
                );
              }
            });
          }
          r.players.forEach((p) => {
            if (p.parent == null) {
              tempPlrs.push(p);
            }
          });
          tempPlrs.forEach((p) => {
            const exist = [...r.players].find(
              (ep) => ep.nickname === p.nickname
            );
            if (exist) {
              r.removePlayer(exist);
            }
            [...p.attributes].forEach((a) => a.setParent(p));
            r.addPlayer(p);
          });
        });
        setRoles(parsed);
      } catch (e) {
        setRoles([]);
      }
    }
    try {
      const st = getLatestGameState();
      if (st) {
        setGameState(st);
      }
    } catch (e) {
      setStep(1);
      setGameState(null);
    }
  }, []);
  useEffect(() => {
    serverFunctions.getDatesWithGamesMetadata().then((data) => {
      setDatesWithGamesMetadata(data);
    });
  }, []);
  const onGameMetaChange = () => {
    serverFunctions.getDatesWithGamesMetadata().then((data) => {
      setDatesWithGamesMetadata(data);
    });
  };
  const clearGameState = () => setGameState(null);
  const undoGameStae = () => {
    setGameState(undoGameState());
  };
  const nextStep = () => {
    setStep((prev) => {
      const tmp = (prev % 3) + 1;
      localStorage.setItem(CURRENTSTEP, SuperJson.stringify(tmp));
      return tmp;
    });
  };
  const prevStep = () => {
    setStep((prev) => {
      const tmp = prev - 1;
      localStorage.setItem(CURRENTSTEP, SuperJson.stringify(tmp));
      return tmp;
    });
  };
  return (
    <div className="flex flex-col h-screen">
      {step === 1 && (
        <PlayerSettings
          players={players}
          setPlayers={setPlayers}
          nextStep={nextStep}
          gamesMetadata={dateswithGamesMetadata}
          onGameMetaChange={onGameMetaChange}
        />
      )}
      {step === 2 && (
        <RoleSelection
          roles={roles}
          setRoles={setRoles}
          nextStep={nextStep}
          prevStep={prevStep}
          players={players}
          setGameState={setGameState}
        />
      )}
      {step === 3 && gameState && (
        // <GameProvider gameSVC={gameState}>
        <Game
          nextStep={nextStep}
          undoGameState={undoGameStae}
          clearGameState={clearGameState}
          onGameSaved={onGameMetaChange}
          gameState={gameState}
        />
        // </GameProvider>
      )}
    </div>
  );
};
export default App;
