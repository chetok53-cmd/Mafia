/* eslint-disable no-shadow */
export enum TimesOfDay {
  NIGHT = 'Ніч',
  MORNING = 'Ранок',
  MIDDAY = 'День',
  EVENING = 'Вечір',
}
export enum ColorsOfRoles {
  RED = 'Червоний',
  GRAY = 'Сірий',
  BLACK = 'Чорний',
}
export enum AliveStatus {
  ALIVE = 'Живий',
  DEAD = 'Мертвий',
}

export enum Fractions {
  CIVIL = 'Мирний',
  MAFIA = 'Мафія',
  YAKUZA = 'Якудза',
  RENEGADE = 'Ізгой',
  SECT = 'Секта',
}
export enum BlockedOrDeadOrSkipInRolesTurn {
  ALLDEAD = `Усі мертві`,
  ROLEBLOCKED = `Роль заблокована`,
  ROLESURGICALBLOCKED = `Роль заблокована`,
  ROLEILLUSIONED = `Гравець поза грою`,
  PLAYERBLOCKED = `Гравця замутили (Голос)`,
  PLAYERBLOCKEDTOTALK = `Гравця замутили (Говорити)`,
  SKIPPED = `Вирішив не діяти`,
}
export enum Voting {
  FIRST = `Голосування`,
  SECOND = `Дод. Голосування`,
  MIDDLE = `Голосування за двох`,
}

export enum switcher {
  cancel = `[[color:yellow]СКАСУВАННЯ[/color]]`,
  install = `[[color:green]ВСТАНОВЛЕННЯ[/color]]`,
}
