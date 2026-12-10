import React, { useMemo, memo } from 'react';
import { Select, SelectItem, SharedSelection } from '@heroui/react';
import Role from '../../data/roles/role';

interface Props {
  roles: Role[];
  startPlayer: SharedSelection;
  setStartPlayer: React.Dispatch<React.SetStateAction<SharedSelection>>;
}

const StartPlayerSelect = memo(function StartPlayerSelect({
  roles,
  startPlayer,
  setStartPlayer,
}: Props) {
  const selectedPlayerToStart = useMemo(() => {
    return roles
      .flatMap((role) => Array.from(role.players))
      .filter((player, index, self) => self.indexOf(player) === index)
      .sort((a, b) => a.id - b.id);
  }, [roles]);

  return (
    <Select
      className="w-full lg:w-auto lg:min-w-[160px]"
      color="default"
      aria-label="Виберіть гравця для початку ходу"
      size="sm"
      items={selectedPlayerToStart}
      selectedKeys={startPlayer}
      onSelectionChange={setStartPlayer}
      placeholder="Початок голосування"
      renderValue={(items) => {
        return items.map((item) => (
          <span key={item.key}>
            #{item.data?.id} {item.data?.nickname}
          </span>
        ));
      }}
    >
      {(p) => (
        <SelectItem key={p.id} textValue={p.nickname}>
          #{p.id} {p.nickname}
        </SelectItem>
      )}
    </Select>
  );
});

export default StartPlayerSelect;
