import Effect from './effects/effect';
import HasAlibi from './effects/HasAlibi';
import Immunity from './effects/Immunity';
import {
  TimesOfDay,
  ColorsOfRoles,
  AliveStatus,
  Voting,
  Fractions,
} from './enums';
import { playerStats } from './GameWithPlayers';
import { Player } from './player';
import Leader from './roles/CivilLeader';
import { Role } from './roles/role';

interface PlayerSnapshot {
  id: number;
  status: AliveStatus;
  rolename: string;
}
export class GameSVC {
  electionDay: Voting | null = null;

  dayVoting: Map<number, { count: number; diff: number }> = new Map();

  prevDayVoting: Map<number, { count: number; diff: number }> = new Map();

  daySecondVoting: Map<number, { count: number; diff: number }> = new Map();

  prevDaySecondVoting: Map<number, { count: number; diff: number }> = new Map();

  dayCounter: number = 1;

  dayTurnShift: number = 0;

  currentTurn: string | null = null;

  eveningSnapshot: PlayerSnapshot[] = [];

  morningSnapshot: PlayerSnapshot[] = [];

  stats: string = '';

  currentTime: TimesOfDay = TimesOfDay.NIGHT;

  roles: Role[];

  sortedNightRoles: Role[] = [];

  morningOrEveningRoles: Role[] = [];

  kickBoth: boolean = false;

  votingArray: Array<number> = [];

  negativeRounds: boolean = false;

  skipVoting: boolean = false;

  listeners: (() => void)[] = [];

  constructor(roles: Role[], dTS?: number) {
    this.roles = roles;
    this.roles.forEach((role) => {
      role.setParent(this);
    });
    this.setSortedNightRoles();
    if (dTS) {
      this.dayTurnShift = dTS;
    }
    this.appendStats(
      `[color:yellow]Ролі та гравці[/color]: \n${this.roles
        .map((r) => {
          const { players } = r;
          const hasplayers = players.size > 0;
          const formattedPlayers = [...players]
            .map((p) => `#${p.id} ${p.nickname}`)
            .join(`, `);
          return `${r.name}${hasplayers ? ` - [ ${formattedPlayers} ]` : ``}`;
        })
        .join(`\n`)}\n[color:yellow]Імунітет[/color]: ${this.getAllPlayers()
        .filter((p) => {
          const isImmunity = [...p.attributes].some(
            (e) => e instanceof Immunity
          );
          if (isImmunity) {
            return true;
          }
          return false;
        })
        .map((p) => `#${p.id} ${p.nickname}`)
        .join(
          ', '
        )}\n[color:yellow]Початок голосування/обговорення з[/color]: ${(() => {
        const player =
          this.getAllPlayers().find((p) => p.id - 1 === this.dayTurnShift) ??
          this.getAllPlayers().find((p) => p.id === 1);
        return player ? `#${player.id} ${player.nickname}` : 'невідомий';
      })()}\n[color:green]ПОЧАТОК ГРИ[/color]: ${this.currentTime} ${
        this.dayCounter
      }`
    );
  }

  subscribe(listener: () => void) {
    if (!this.listeners.includes(listener)) {
      this.listeners.push(listener);
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach((l) => {
      if (l !== null) {
        l();
      }
    });
  }

  getSnapshot() {
    return this; // корень snapshot для useSyncExternalStore
  }

  addVotes(target: Player, votes: number, d?: number): void {
    if (this.skipVoting === true) {
      this.clearDayVoting(TimesOfDay.MIDDAY);
      return;
    }
    const election =
      this.electionDay === Voting.FIRST ? this.dayVoting : this.daySecondVoting;
    const targetVotes = election.get(target.id) || { count: 0, diff: 0 };
    if (votes === 0) {
      election.set(target.id, {
        count: targetVotes.count,
        diff: targetVotes.diff - 1,
      });
    }
    if (votes === 1) {
      election.set(target.id, {
        count: targetVotes.count + votes,
        diff: d ? targetVotes.diff + d : targetVotes.diff,
      });
    }
    if (votes === 2) {
      election.set(target.id, {
        count: targetVotes.count + votes,
        diff: targetVotes.diff + 1,
      });
    }
  }

  addMorningOrEveningRoles(role: Role) {
    this.morningOrEveningRoles.push(role);
  }

  deleteMorningOrEveningRoles(role: Role) {
    this.morningOrEveningRoles = this.morningOrEveningRoles.filter(
      (r) => r !== role
    );
  }

  clearMorningOrEveningRoles() {
    this.morningOrEveningRoles = [];
  }

  clearDayVoting(time?: TimesOfDay) {
    // eslint-disable-next-line no-empty
    if (time) {
    }
    this.prevDayVoting = new Map(this.dayVoting);
    this.prevDaySecondVoting = new Map(this.daySecondVoting);
    this.dayVoting = new Map();
    this.daySecondVoting = new Map();
    this.getAllAlivePlayers().forEach((p) => {
      if (p.parent instanceof Leader) {
        p.setVotes(2);
      } else {
        p.setVotes(1);
      }
    });
    this.electionDay = Voting.FIRST;
  }

  setSortedNightRoles() {
    this.sortedNightRoles = this.updateSortedTimeRoles(TimesOfDay.NIGHT);
  }

  updateSortedTimeRoles(time: TimesOfDay): Role[] {
    const sortedRoles = this.roles
      .filter((role) => role.activationTime.includes(time))
      .sort((a, b) => a.priority - b.priority);
    return sortedRoles;
  }

  appendStats(newText: string) {
    this.stats = this.stats
      ? `${this.stats}\n${this.currentTime} ${this.dayCounter}: ${newText}`
      : newText;
    this.notify();
  }

  appendToLastStatsString(newText: string) {
    this.stats = this.stats.replace(/\n$/, ``)
      ? `${this.stats}${newText}`
      : newText;
    this.notify();
  }

  private saveSnapshot(): PlayerSnapshot[] {
    // Получаем всех игроков (или живых игроков, если нужны только они)
    const players = this.getAllPlayers();
    return players.map((p) => ({
      id: p.id,
      status: p.status,
      rolename: p.parent!.name,
    }));
  }

  private getSnapshotDifferences(snapshot: PlayerSnapshot[]): string {
    const currentTime =
      this.currentTime === TimesOfDay.MORNING
        ? 'Зміни з вечора до ранку'
        : 'Зміни з ранку до вечора';

    const players = this.getAllPlayers();
    const currentSnapshot = players.map((p) => ({
      id: p.id,
      status: p.status,
      rolename: p.parent?.name ?? 'неизвестно',
    }));

    const changes = snapshot.filter((t) => {
      const current = currentSnapshot.find((m) => m.id === t.id);
      if (!current) return false;
      return current.status !== t.status || current.rolename !== t.rolename;
    });

    if (changes.length === 0) {
      return `${currentTime}: гравці не змінилися.`;
    }

    const messages = changes.map((change) => {
      const player = players.find((p) => p.id === change.id);
      if (!player) return null;

      const statusChanged = player.status !== change.status;
      const roleChanged = player.parent?.name !== change.rolename;

      const parts = [];

      if (statusChanged) {
        parts.push(
          `змінив статус: ${change.status} -> ${
            player.executed ? 'Страчений' : player.status
          }`
        );
      }

      if (roleChanged) {
        parts.push(
          `змінив роль: ${change.rolename} -> ${
            player.parent?.name ?? 'неизвестно'
          }`
        );
      }

      return `#${player.id} ${player.nickname} (${
        player.parent?.name ?? 'неизвестно'
      }) ${parts.join(' | ')}`;
    });

    return `${currentTime}:\n${messages.filter(Boolean).join('\n')}`;
  }

  getDayTurnShift(): number {
    return this.dayTurnShift;
  }

  setDayTurnShift(shift: number): void {
    if (this.electionDay === Voting.FIRST) {
      this.dayTurnShift = shift;
      this.setVotingArray();
      this.setTurn(null);
      this.processPhase();
    }
    this.notify();
  }

  public getNegativeRounds(): boolean {
    return this.negativeRounds;
  }

  public setNegativeRounds(value: boolean): void {
    this.negativeRounds = value;
    const player = this.getCurrentTurn;
    if (this.votingArray.length > 0 && player instanceof Player) {
      this.setVotingArray(player);
    }
    this.notify();
  }

  getCurrentTime(): TimesOfDay {
    return this.currentTime;
  }

  addRole(role: Role) {
    role.setParent(this);
    this.roles.push(role);
  }

  removeRole(role: Role): void {
    const index = this.roles.indexOf(role);
    if (index !== -1) {
      this.roles.splice(index, 1);
    }
  }

  getRoleByName(name: string): Role {
    const role =
      this.roles.find((r) => r.name === name) ||
      this.roles.find((r) => r.constructor.name === name);
    if (!role) {
      throw new Error(`Роль с именем ${name} не найдена`);
    }
    return role;
  }

  get getCurrentTurn(): Role | Player | Voting | null {
    if (this.currentTurn === null) return null;

    if (this.currentTime === TimesOfDay.NIGHT) {
      return (
        this.sortedNightRoles.find((r) => r.name === this.currentTurn) || null
      );
    }
    if (this.currentTime === TimesOfDay.MORNING) {
      return this.roles.find((r) => r.name === this.currentTurn) || null;
    }
    if (this.currentTime === TimesOfDay.MIDDAY) {
      if (this.currentTurn === Voting.MIDDLE) {
        return Voting.MIDDLE;
      }
      const player = this.getAllPlayers().find(
        (p) => p.nickname === this.currentTurn
      );
      if (player) {
        return player;
      }
      return null;
    }
    if (this.currentTime === TimesOfDay.EVENING) {
      return this.roles.find((r) => r.name === this.currentTurn) || null;
    }
    return null;
  }

  setTurn(forcedTurn: Role | Player | Voting | null): void {
    if (forcedTurn instanceof Role) {
      this.currentTurn = forcedTurn.name;
      return;
    }
    if (forcedTurn instanceof Player) {
      this.currentTurn = forcedTurn.nickname;
      return;
    }
    if (forcedTurn === Voting.MIDDLE) {
      this.currentTurn = forcedTurn;
      return;
    }
    this.currentTurn = null;
  }

  public processPhase(): void {
    switch (this.currentTime) {
      case TimesOfDay.NIGHT:
        this.handleNightPhase();
        break;

      case TimesOfDay.MORNING:
        this.handleMorningPhase();
        break;

      case TimesOfDay.MIDDAY:
        // Логика для дневного времени
        this.handleMiddayPhase();
        break;

      case TimesOfDay.EVENING:
        // Логика для вечера
        this.handleEveningPhase();
        break;

      default:
        break;
    }
    this.notify();
  }

  private handleNightPhase(): void {
    if (this.eveningSnapshot.length === 0 && this.dayCounter === 1) {
      this.eveningSnapshot = this.saveSnapshot();
      this.clearDayVoting(TimesOfDay.NIGHT);
    }

    // Если таких ролей нет, переходим к следующей фазе.
    if (this.sortedNightRoles.length === 0) {
      this.nextPhase();
      return;
    }
    const currentRole = this.getCurrentTurn;
    // Если текущий ход не задан или не является ролью, начинаем с первой роли.
    if (!currentRole || !(currentRole instanceof Role)) {
      this.setTurn(this.sortedNightRoles[0]);
      return;
    }
    // Находим индекс текущей роли в отсортированном списке.
    const currentIndex = this.sortedNightRoles.findIndex(
      (role) => role.name === currentRole.name
    );
    // Если текущая роль не найдена, начинаем с первой.
    if (currentIndex === -1) {
      this.setTurn(this.sortedNightRoles[0]);
      return;
    }
    // Если текущая роль последняя в списке, то все роли уже сделали ход — вызываем nextPhase().
    if (currentIndex === this.sortedNightRoles.length - 1) {
      this.currentTurn = null;
      this.nextPhase();
      this.resolveEffects();
    } else {
      this.setTurn(this.sortedNightRoles[currentIndex + 1]);
      this.resolveEffects();
    }
  }

  private setTurnToNextPlayer(): void {
    const alivePlayers =
      this.negativeRounds === false
        ? this.getAllAlivePlayers().sort((a, b) => a.id - b.id)
        : this.getAllAlivePlayers().sort((a, b) => b.id - a.id);
    if (alivePlayers.length === 0) return;

    let nextPlayer: Player;
    const currentIndex = alivePlayers.findIndex(
      (player) => player.id === this.dayTurnShift
    );

    if (currentIndex !== -1) {
      nextPlayer = alivePlayers[(currentIndex + 1) % alivePlayers.length];
    } else {
      nextPlayer =
        (this.negativeRounds === false
          ? alivePlayers.find((player) => player.id > this.dayTurnShift)
          : alivePlayers.find((player) => player.id < this.dayTurnShift)) ||
        alivePlayers[0];
    }
    this.dayTurnShift = nextPlayer.id;
  }

  private handleMorningPhase(): void {
    this.resolveEffects();
    if (this.morningOrEveningRoles.length === 0) {
      if (this.eveningSnapshot.length !== 0)
        this.appendStats(this.getSnapshotDifferences(this.eveningSnapshot));
      this.eveningSnapshot = [];
      if (this.morningSnapshot.length === 0) {
        this.morningSnapshot = this.saveSnapshot();
      }
      this.setTurnToNextPlayer();
      this.setVotingArray();
      this.setTurn(null);
      this.nextPhase();
    } else {
      const nextRole = this.morningOrEveningRoles[0];
      this.setTurn(nextRole);
      this.deleteMorningOrEveningRoles(nextRole);
    }
  }

  hasTwoTopVotedPlayers(v: Voting): boolean {
    const votingDay =
      v === Voting.FIRST ? this.dayVoting : this.daySecondVoting;
    if (votingDay.size < 2) return false;

    const maxVotes = Math.max(...[...votingDay.values()].map((vl) => vl.count));

    if (maxVotes < 2) return false;

    const topPlayers = [...votingDay.values()].filter(
      (votes) => votes.count === maxVotes
    );

    return topPlayers.length >= 2;
  }

  getTwoTopVotedPlayers(v: Voting): Player[] {
    const votingDay =
      v === Voting.FIRST ? this.dayVoting : this.daySecondVoting;
    if (votingDay.size < 2) return []; // Если голосовали меньше двух людей, возвращаем пустой массив

    const players = this.getAllPlayers(); // Получаем всех игроков

    // Создаем массив [игрок, количество голосов], если он есть в dayVoting
    const votedPlayers = players
      .map(
        (player) =>
          [player, votingDay.get(player.id) ?? 0] as [
            Player,
            { count: number; diff: number }
          ]
      )
      .filter(([, votes]) => votes.count > 0); // Убираем игроков без голосов

    if (votedPlayers.length < 2) return []; // Если голосовали менее 2 игроков, нет смысла проверять

    const maxVotes = Math.max(...votedPlayers.map(([, votes]) => votes.count)); // Находим макс. число голосов

    if (maxVotes < 2) return []; // Если максимум голосов < 2, нет смысла проверять

    // Оставляем только тех, у кого максимальное количество голосов
    const topPlayers = votedPlayers
      .filter(([, votes]) => votes.count === maxVotes)
      .map(([player]) => player);

    return topPlayers.length >= 2 ? topPlayers : []; // Возвращаем только если их ровно 2
  }

  private getTopVotedPlayer(v: Voting): Player | null {
    if (this.hasTwoTopVotedPlayers(v)) return null; // Если два топа, вернем null

    const votingDay =
      v === Voting.FIRST ? this.dayVoting : this.daySecondVoting;

    return Array.from(votingDay).reduce<{
      player: Player | null;
      maxVotes: number;
    }>(
      (acc, [playerId, votes]) => {
        if (votes.count > acc.maxVotes && votes.count !== 1) {
          return {
            player: this.getPlayerByid(playerId) ?? null,
            maxVotes: votes.count,
          };
        }
        return acc;
      },
      { player: null, maxVotes: 0 }
    ).player;
  }

  private setVotingArray(player?: Player): void {
    this.votingArray = player
      ? this.votingArray
      : this.getAllAlivePlayers().map((p) => p.id);
    if (this.negativeRounds === false) {
      this.votingArray.sort((a, b) => a - b);
    } else {
      this.votingArray.sort((a, b) => b - a);
    }
    let startIndex = this.votingArray.findIndex((id) => {
      if (this.negativeRounds === false) {
        if (player && id >= player.id) {
          return true;
        }
        if (!player && id >= this.dayTurnShift) {
          return true;
        }
        return false;
      }
      if (player && id <= player.id) {
        return true;
      }
      if (!player && id <= this.dayTurnShift) {
        return true;
      }
      return false;
    });
    if (startIndex === -1) startIndex = 0;
    this.votingArray = [
      ...this.votingArray.slice(startIndex),
      ...this.votingArray.slice(0, startIndex),
    ];
  }

  private getPlayerFromVotingArray(): Player | null {
    if (this.votingArray.length === 0) return null;
    const playerId = this.votingArray[0];
    if (playerId === undefined) return null;
    return this.getPlayerByid(playerId) || null;
  }

  private removeCurrentPlayerFromVotingArray(player: Player): void {
    this.votingArray = this.votingArray.filter((id) => id !== player.id);
  }

  private handleMiddayPhase(): void {
    if (this.currentTurn === Voting.MIDDLE) {
      if (this.kickBoth) {
        const pWOA = this.getTwoTopVotedPlayers(Voting.FIRST).filter(
          (p) => !Array.from(p.attributes).some((e) => e instanceof HasAlibi)
        );
        pWOA.forEach((p) => {
          p.setStatus(AliveStatus.DEAD);
          p.setExecuted(true);
        });
        this.kickBoth = false;
        this.setTurn(null);
        this.nextPhase();
      } else {
        this.electionDay = Voting.SECOND;
        this.setVotingArray();
        const topPlayers = this.getTwoTopVotedPlayers(Voting.FIRST);
        if (topPlayers.length >= 2) {
          this.votingArray = this.votingArray.filter(
            (id) => !topPlayers.some((top) => top.id === id)
          );
        }
        this.setTurn(null);
        this.processPhase();
      }
    } else {
      if (!(this.getCurrentTurn instanceof Player)) {
        this.setTurn(this.getPlayerFromVotingArray());
        return;
      }

      if (this.votingArray.length === 1) {
        if (this.electionDay === Voting.FIRST) {
          const hasA = this.getTwoTopVotedPlayers(Voting.FIRST).some((p) =>
            Array.from(p.attributes).some((e) => e instanceof HasAlibi)
          );
          if (
            this.hasTwoTopVotedPlayers(Voting.FIRST) &&
            !(this.getTwoTopVotedPlayers(Voting.FIRST).length === 2 && hasA)
          ) {
            this.setTurn(Voting.MIDDLE);
            return;
          }
          if (!this.hasTwoTopVotedPlayers(Voting.FIRST)) {
            const p = this.getTopVotedPlayer(Voting.FIRST);
            if (
              p &&
              !Array.from(p?.attributes).some((e) => e instanceof HasAlibi)
            ) {
              p.setStatus(AliveStatus.DEAD);
              p.setExecuted(true);
            }
          }
          if (this.getTwoTopVotedPlayers(Voting.FIRST).length === 2 && hasA) {
            const pWOa = this.getTwoTopVotedPlayers(Voting.FIRST).find(
              (p) =>
                !Array.from(p.attributes).some((e) => e instanceof HasAlibi)
            );
            pWOa?.setStatus(AliveStatus.DEAD);
            pWOa?.setExecuted(true);
          }
        }
        if (this.electionDay === Voting.SECOND) {
          if (!this.hasTwoTopVotedPlayers(Voting.SECOND)) {
            const p = this.getTopVotedPlayer(Voting.SECOND);
            if (
              p &&
              !Array.from(p.attributes).some((e) => e instanceof HasAlibi)
            ) {
              p?.setStatus(AliveStatus.DEAD);
              p?.setExecuted(true);
            }
          }
        }
        this.resolveEffects();
        this.setTurn(null);
        this.nextPhase();
      } else {
        this.removeCurrentPlayerFromVotingArray(this.getCurrentTurn as Player);
        this.setTurn(this.getPlayerFromVotingArray());
        this.resolveEffects();
      }
    }
  }

  private handleEveningPhase(): void {
    this.resolveEffects();
    if (this.morningOrEveningRoles.length === 0) {
      if (this.morningSnapshot.length !== 0)
        this.appendStats(this.getSnapshotDifferences(this.morningSnapshot));
      this.morningSnapshot = [];
      if (this.eveningSnapshot.length === 0) {
        this.eveningSnapshot = this.saveSnapshot();
      }
      this.setTurn(null);
      this.clearDayVoting(TimesOfDay.EVENING);
      this.skipVoting = false;
      this.nextPhase();
    } else {
      const nextRole = this.morningOrEveningRoles[0];
      this.setTurn(nextRole);
      this.deleteMorningOrEveningRoles(nextRole);
    }
  }

  getGraysColor(): ColorsOfRoles {
    const blackRoleExists = this.roles.some(
      (role) =>
        role.color === ColorsOfRoles.BLACK &&
        Array.from(role.players).some((p) => p.status === AliveStatus.ALIVE)
    );

    return blackRoleExists ? ColorsOfRoles.RED : ColorsOfRoles.BLACK;
  }

  unsetEffectsWithGivenPlayer(target: Player) {
    this.getAllPlayers().forEach((p) => {
      p.attributes.forEach((e) => {
        if (e.settedBy.has(target.id)) {
          e.settedBy.delete(target.id);
          if (e.settedBy.size === 0) {
            p.removeEffect(e);
          }
        }
      });
    });
  }

  getPlayerByid(playerId: number): Player | undefined {
    return this.getAllPlayers().find((p) => p.id === playerId);
  }

  getAllPlayers() {
    return this.roles
      .flatMap((role) => Array.from(role.players))
      .filter((player, index, self) => self.indexOf(player) === index) // Убираем дубликаты
      .sort((a, b) => a.id - b.id); // Сортируем по id
  }

  getAllAlivePlayers() {
    return this.getAllPlayers()
      .filter((p) => p.status === AliveStatus.ALIVE) // Фильтруем живых
      .sort((a, b) => a.id - b.id); // Сортируем по id
  }

  groupPlayersByFaction() {
    return this.getAllPlayers().reduce<{ [key: string]: Player[] }>(
      (acc, player) => {
        const { fraction } = player.parent!;
        if (!acc[fraction]) acc[fraction] = [];
        acc[fraction].push(player);
        return acc;
      },
      {}
    );
  }

  nextPhase(): void {
    const nextPhase = this.getNextPhase();
    if (nextPhase === TimesOfDay.NIGHT) {
      this.dayCounter += 1;
    }
    this.currentTime = nextPhase;
    this.processPhase();
  }

  private getNextPhase(): TimesOfDay {
    const phases: TimesOfDay[] = [
      TimesOfDay.NIGHT,
      TimesOfDay.MORNING,
      TimesOfDay.MIDDAY,
      TimesOfDay.EVENING,
    ];
    const currentIndex = phases.indexOf(this.currentTime);
    return phases[(currentIndex + 1) % phases.length];
  }

  private resolveEffects(): void {
    const sortedEffects: { effect: Effect; player: Player }[] = [];

    this.getAllPlayers().forEach((player) => {
      player.attributes.forEach((effect) => {
        if (effect.activationTime.has(this.currentTime)) {
          sortedEffects.push({ effect, player });
        }
      });
    });

    sortedEffects
      .sort((a, b) => a.effect.priority - b.effect.priority)
      .forEach(({ effect, player }) => {
        if (player.attributes.has(effect)) {
          effect.execute();
        }
      });
  }

  getFactions(): string[] {
    const factionSet = new Set<string>();
    this.getAllPlayers().forEach((p) => {
      if (p.parent!.fraction !== Fractions.RENEGADE) {
        factionSet.add(p.parent!.fraction);
      } else {
        factionSet.add(p.parent!.name);
      }
    });
    return [...factionSet];
  }

  recalculatePoints(
    players: playerStats[],
    winningFaction: string[]
  ): playerStats[] {
    return players.map((pl) => {
      const p = this.getPlayerByNickname(pl.nickname);
      if (!p) return pl;

      const pRole = p.parent!;
      const isWinning =
        winningFaction.some((wf) => wf === pRole.fraction) ||
        winningFaction.some((wf) => wf === pRole.name);

      // ✅ Логика начисления winPoints
      let winPoints = 0;
      if (isWinning) {
        if (
          pRole.color === ColorsOfRoles.RED ||
          pRole.color === ColorsOfRoles.BLACK
        ) {
          winPoints = 2;
        } else {
          winPoints = 3;
        }
      }

      const { fouls } = p.fouls === pl.fouls ? p : pl;
      const losingPoints = !isWinning ? 1 : 0;
      const alivePoints = p.status === AliveStatus.ALIVE && isWinning ? 1 : 0;

      let { hostPoints } = pl;
      let { bestPlayerPoints } = pl;
      let { guessPoints } = pl;

      // ✅ Если фолов >= 3 → обнуляем все очки кроме фолов
      let totalPoints = 0;
      if (fouls >= 3) {
        winPoints = 0;
        hostPoints = 0;
        bestPlayerPoints = 0;
        guessPoints = 0;
        totalPoints = -5; // штраф
      } else {
        totalPoints =
          losingPoints +
          alivePoints +
          winPoints +
          hostPoints +
          bestPlayerPoints +
          guessPoints;
      }

      return {
        id: p.id,
        name: p.name,
        nickname: p.nickname,
        role: pRole.name,
        fouls,
        losingPoints: fouls >= 3 ? 0 : losingPoints,
        alivePoints: fouls >= 3 ? 0 : alivePoints,
        winPoints,
        hostPoints,
        bestPlayerPoints,
        guessPoints,
        totalPoints,
      };
    });
  }

  getPlayerByNickname(nickname: string): Player {
    return this.getAllPlayers().find((p) => p.nickname === nickname)!;
  }
}
export default GameSVC;
