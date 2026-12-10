/* eslint-disable @typescript-eslint/no-explicit-any */
import Advocate from './MafiaAdvocate';
import Agent from './CivilAgent';
import Avenger from './CivilAvenger';
import Beagle from './MafiaBeagle';
import Bodyguard from './CivilBodyguard';
import Civil from './Civil';
import Detective from './CivilDetective';
import Doctor from './CivilDoctor';
import Investigator from './CivilInvestigator';
import Journalist from './CivilJournalist';
import Lover from './CivilLover';
import Lucky from './CivilLucky';
import Mafia from './Mafia';
import MafiaBoss from './MafiaBoss';
import Maniac from './RenegadeManiac';
import Patrol from './CivilPatrol';
import Poisoner from './RenegadePoisoner';
import Priest from './CivilPriest';
import Revolutionary from './RenegadeRevolutionary';
import Role from './role';
import Sectarian from './Sectarian';
import SectarianHead from './SectarianHead';
import Werewolf from './MafiaWerewolf';
import MafiaDoctor from './MafiaDoctor';
import Blackmailer from './MafiaBlackmailer';
import Yakuza from './Yakuza';
import YakuzaAdvocate from './YakuzaAdvocate';
import YakuzaBeagle from './YakuzaBeagle';
import YakuzaBlackmailer from './YakuzaBlackmailer';
import YakuzaBoss from './YakuzaBoss';
import YakuzaDoctor from './YakuzaDoctor';
import YakuzaWerewolf from './YakuzaWerewolf';
import Conman from './RenegadeConman';
import Herbalist from './CivilHerbalist';
import Surgeon from './CivilSurgeon';
import Armed from './CivilArmed';
import Illusionist from './CivilIllusionist';
import Saboteur from './CivilSaboteur';
import Clown from './RenegadeClown';
import Trapper from './CivilTrapper';
import Optimist from './CivilOptimist';
import Basikalo from './CivilBasikalo';
import Leader from './CivilLeader';
import Defector from './CivilDefector';
import Witness from './CivilWitness';
import Pathfinder from './CivilPathfinder';
import Exchanger from './RenegadeExchanger';
import PlagueDoctor from './RenegadePlagueDoctor';
import Gemini from './CivilGemini';
import YakuzaTrickster from './YakuzaTrickster';
import MafiaTrickster from './MafiaTrickster';
import DarkPriest from './RenegadeDarkPriest';
import InLover from './CivilinLover';
import MafiaVictim from './MafiaVictim';
import YakuzaVictim from './YakuzaVictim';

let roleRegistry: Map<
  string,
  {
    constructor: new (...args: any[]) => Role;
    dependency?: string;
    rolexmpl: Role;
  }
> | null = null;

const initRoleRegistry = () => {
  if (!roleRegistry) {
    roleRegistry = new Map([
      [
        new Advocate(new Mafia()).name,
        {
          constructor: Advocate,
          dependency: new Mafia().name,
          rolexmpl: new Advocate(new Mafia()),
        },
      ],
      [
        new Agent(new Mafia()).name,
        {
          constructor: Agent,
          dependency: new Mafia().name,
          rolexmpl: new Agent(new Mafia()),
        },
      ],
      [new Avenger().name, { constructor: Avenger, rolexmpl: new Avenger() }],
      [new Leader().name, { constructor: Leader, rolexmpl: new Leader() }],
      [new Gemini().name, { constructor: Gemini, rolexmpl: new Gemini() }],
      [
        new Defector().name,
        { constructor: Defector, rolexmpl: new Defector() },
      ],
      [
        new Pathfinder().name,
        { constructor: Pathfinder, rolexmpl: new Pathfinder() },
      ],
      [new Witness().name, { constructor: Witness, rolexmpl: new Witness() }],
      [
        new Basikalo().name,
        { constructor: Basikalo, rolexmpl: new Basikalo() },
      ],
      [
        new Optimist().name,
        { constructor: Optimist, rolexmpl: new Optimist() },
      ],
      [
        new MafiaVictim(new Mafia()).name,
        {
          constructor: MafiaVictim,
          dependency: new Mafia().name,
          rolexmpl: new MafiaVictim(new Mafia()),
        },
      ],
      [
        new YakuzaVictim(new Yakuza()).name,
        {
          constructor: YakuzaVictim,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaVictim(new Yakuza()),
        },
      ],

      [new Trapper().name, { constructor: Trapper, rolexmpl: new Trapper() }],
      [
        new Herbalist().name,
        { constructor: Herbalist, rolexmpl: new Herbalist() },
      ],
      [new Surgeon().name, { constructor: Surgeon, rolexmpl: new Surgeon() }],
      [
        new Saboteur().name,
        { constructor: Saboteur, rolexmpl: new Saboteur() },
      ],

      [new Armed().name, { constructor: Armed, rolexmpl: new Armed() }],
      [new InLover().name, { constructor: InLover, rolexmpl: new InLover() }],
      [
        new Beagle(new Mafia()).name,
        {
          constructor: Beagle,
          dependency: new Mafia().name,
          rolexmpl: new Beagle(new Mafia()),
        },
      ],
      [
        new Bodyguard().name,
        { constructor: Bodyguard, rolexmpl: new Bodyguard() },
      ],
      [new Civil().name, { constructor: Civil, rolexmpl: new Civil() }],
      [new Conman().name, { constructor: Conman, rolexmpl: new Conman() }],
      [
        new Detective().name,
        { constructor: Detective, rolexmpl: new Detective() },
      ],
      [new Doctor().name, { constructor: Doctor, rolexmpl: new Doctor() }],
      [
        new Investigator().name,
        { constructor: Investigator, rolexmpl: new Investigator() },
      ],
      [
        new Journalist().name,
        { constructor: Journalist, rolexmpl: new Journalist() },
      ],
      [new Lover().name, { constructor: Lover, rolexmpl: new Lover() }],
      [new Lucky().name, { constructor: Lucky, rolexmpl: new Lucky() }],
      [new Mafia().name, { constructor: Mafia, rolexmpl: new Mafia() }],
      [new Clown().name, { constructor: Clown, rolexmpl: new Clown() }],
      [
        new MafiaBoss(new Mafia()).name,
        {
          constructor: MafiaBoss,
          dependency: new Mafia().name,
          rolexmpl: new MafiaBoss(new Mafia()),
        },
      ],
      [new Maniac().name, { constructor: Maniac, rolexmpl: new Maniac() }],
      [
        new Patrol().name,
        {
          constructor: Patrol,
          dependency: new Detective().name,
          rolexmpl: new Patrol(),
        },
      ],
      [new Priest().name, { constructor: Priest, rolexmpl: new Priest() }],
      [
        new Poisoner().name,
        { constructor: Poisoner, rolexmpl: new Poisoner() },
      ],
      [
        new Revolutionary().name,
        { constructor: Revolutionary, rolexmpl: new Revolutionary() },
      ],
      [
        new Illusionist().name,
        { constructor: Illusionist, rolexmpl: new Illusionist() },
      ],
      [
        new Sectarian(new SectarianHead()).name,
        {
          constructor: Sectarian,
          dependency: new SectarianHead().name,
          rolexmpl: new Sectarian(new SectarianHead()),
        },
      ],
      [
        new Exchanger().name,
        { constructor: Exchanger, rolexmpl: new Exchanger() },
      ],
      [
        new DarkPriest().name,
        { constructor: DarkPriest, rolexmpl: new DarkPriest() },
      ],
      [
        new PlagueDoctor().name,
        { constructor: PlagueDoctor, rolexmpl: new PlagueDoctor() },
      ],

      [
        new SectarianHead().name,
        {
          constructor: SectarianHead,
          dependency: new Sectarian(new SectarianHead()).name,
          rolexmpl: new SectarianHead(),
        },
      ],
      [
        new Werewolf(new Mafia()).name,
        {
          constructor: Werewolf,
          dependency: new Mafia().name,
          rolexmpl: new Werewolf(new Mafia()),
        },
      ],
      [
        new MafiaDoctor(new Mafia()).name,
        {
          constructor: MafiaDoctor,
          dependency: new Mafia().name,
          rolexmpl: new MafiaDoctor(new Mafia()),
        },
      ],
      [
        new MafiaTrickster(new Mafia()).name,
        {
          constructor: MafiaTrickster,
          dependency: new Mafia().name,
          rolexmpl: new MafiaTrickster(new Mafia()),
        },
      ],
      [
        new Blackmailer(new Mafia()).name,
        {
          constructor: Blackmailer,
          dependency: new Mafia().name,
          rolexmpl: new Blackmailer(new Mafia()),
        },
      ],
      [
        new Yakuza().name,
        {
          constructor: Yakuza,
          rolexmpl: new Yakuza(),
        },
      ],
      [
        new YakuzaAdvocate(new Yakuza()).name,
        {
          constructor: YakuzaAdvocate,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaAdvocate(new Yakuza()),
        },
      ],
      [
        new YakuzaTrickster(new Yakuza()).name,
        {
          constructor: YakuzaTrickster,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaTrickster(new Yakuza()),
        },
      ],
      [
        new YakuzaBeagle(new Yakuza()).name,
        {
          constructor: YakuzaBeagle,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaBeagle(new Yakuza()),
        },
      ],
      [
        new YakuzaBlackmailer(new Yakuza()).name,
        {
          constructor: YakuzaBlackmailer,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaBlackmailer(new Yakuza()),
        },
      ],
      [
        new YakuzaBoss(new Yakuza()).name,
        {
          constructor: YakuzaBoss,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaBoss(new Yakuza()),
        },
      ],
      [
        new YakuzaDoctor(new Yakuza()).name,
        {
          constructor: YakuzaDoctor,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaDoctor(new Yakuza()),
        },
      ],
      [
        new YakuzaWerewolf(new Yakuza()).name,
        {
          constructor: YakuzaWerewolf,
          dependency: new Yakuza().name,
          rolexmpl: new YakuzaWerewolf(new Yakuza()),
        },
      ],
    ]);
  }
};

export const getRoleRegistry = () => {
  if (!roleRegistry) {
    initRoleRegistry();
  }
  return roleRegistry!;
};
