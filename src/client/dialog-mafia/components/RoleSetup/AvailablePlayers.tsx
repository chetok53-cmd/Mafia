import React, { useMemo, useCallback, memo } from 'react';
import { Listbox, ListboxItem } from '@heroui/react';
import SuperJson from 'superjson';
import Role from '../../data/roles/role';
import Player from '../../data/player';

const ROLESSAVE = 'ROLES';

interface Props {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  players: (Player | null)[];
  selectedRole: Role | null;
}

const AvailablePlayers = memo(function AvailablePlayers({
  roles,
  setRoles,
  players,
  selectedRole,
}: Props) {
  const availablePlayers = useMemo(() => {
    return [...players].filter(
      (pOrN): pOrN is Player =>
        !!pOrN &&
        !roles.some((r) =>
          Array.from(r.players).some((p) => p && p.nickname === pOrN.nickname)
        )
    );
  }, [players, roles]);

  const handlePlayerClick = useCallback(
    (player: Player) => {
      if (!selectedRole) return;

      setRoles((currentRoles) => {
        const updatedRoles = currentRoles.map((role) => {
          if (role.name === selectedRole.name) {
            const alreadyExists = role.players.has(player);
            if (!alreadyExists) {
              const newPlayer = new Player(
                player.id,
                player.name,
                player.nickname
              );
              role.addPlayer(newPlayer);
            }
          }
          return role;
        });
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [selectedRole, setRoles]
  );

  return (
    <>
      <Listbox
        aria-label="Список доступних гравцiв"
        onAction={(key) => {
          const player = availablePlayers.find(
            (rname) => rname.nickname === key
          );
          if (player) {
            handlePlayerClick(player);
          }
        }}
        variant="light"
        color={'primary'}
        disallowEmptySelection
        className="p-0 gap-0 divide-y divide-default-200"
        emptyContent={null}
      >
        {availablePlayers.map((p) => (
          <ListboxItem
            key={p.nickname}
            className={`cursor-pointer hover:bg-primary-100 mb-1`}
            textValue={p.nickname}
            startContent={
              <div className="flex items-center gap-2">
                <span className="font-bold">#{p.id}</span>
                <span className="font-bold"> {p.nickname}</span>
                <span className=""> {p.name}</span>
              </div>
            }
            endContent={''}
          ></ListboxItem>
        ))}
      </Listbox>
      {availablePlayers.length === 0 && (
        <div className="text-center text-default-400 mt-4">
          Всі гравці вже вибрані
        </div>
      )}
    </>
  );
});

export default AvailablePlayers;
