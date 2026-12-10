/* eslint-disable no-nested-ternary */
import React, { useCallback, memo } from 'react';
import { Card, CardBody, Button, Chip, Tooltip } from '@heroui/react';
import { Icon } from '@iconify/react';
import SuperJson from 'superjson';
import Role from '../../data/roles/role';
import Player from '../../data/player';
import { ColorsOfRoles } from '../../data/enums';
import Immunity from '../../data/effects/Immunity';
import { getRoleRegistry } from '../../data/roles/_RegistryRoles';
import HelperIconWithHeading from './HeadingWithQuestionMark';

const ROLESSAVE = 'ROLES';

interface Props {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  selectedRole: Role | null;
  setSelectedRole: React.Dispatch<React.SetStateAction<Role | null>>;
  onHelperClick: (role: Role) => void;
}

const SelectedRoles = memo(function SelectedRoles({
  roles,
  setRoles,
  selectedRole,
  setSelectedRole,
  onHelperClick,
}: Props) {
  const handleRoleClick = useCallback(
    (role: Role) => {
      setSelectedRole((prev) => (prev === role ? null : role));
    },
    [setSelectedRole]
  );

  const handleAddImmunityPlayer = React.useCallback(
    (targetPlayer: Player) => {
      setRoles((currentRoles) => {
        const updatedRoles = currentRoles.map((role) => {
          role.players.forEach((p) => {
            if (p === targetPlayer) {
              const hasImmunity = [...p.attributes].some(
                (e) => e instanceof Immunity
              );
              if (!hasImmunity) {
                const ImmunityEffect = new Immunity();
                try {
                  p.setEffect(ImmunityEffect);
                } catch (e) {
                  console.error(e);
                }
              }
            }
          });
          return role;
        });
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [setRoles]
  );

  const handleRemoveImmunityPlayer = React.useCallback(
    (targetPlayer: Player) => {
      setRoles((currentRoles) => {
        const updatedRoles = currentRoles.map((role) => {
          role.players.forEach((p) => {
            if (p === targetPlayer) {
              const Immunit = [...p.attributes].find(
                (e) => e instanceof Immunity
              );
              if (Immunit) {
                p.removeEffect(Immunit);
              }
            }
          });
          return role;
        });
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [setRoles]
  );

  const handlePlayerRemoveFromRole = React.useCallback(
    (player: Player, role: Role) => {
      setRoles((currentRoles) => {
        const updatedRoles = currentRoles.map((r, _, rs) => {
          if (r.name === role.name) {
            r.removePlayer(player);
            const rse = rs.find(
              (rp) => rp.belongsTo && rp.belongsTo.name === r.name
            );
            if (rse) {
              rse.removePlayer(player);
            }
          }
          return r;
        });
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [setRoles]
  );

  const handleRemoveRole = React.useCallback(
    (index: Role) => {
      index.players.forEach((p) => handlePlayerRemoveFromRole(p, index));
      setRoles((currentRoles) => {
        const rolesToRemove: Role[] = [];
        rolesToRemove.push(index);
        currentRoles.forEach((r) =>
          r.belongsTo?.name === index.name ||
          getRoleRegistry().get(r.name)!.dependency === index.name
            ? rolesToRemove.push(r)
            : null
        );
        const updatedRoles = currentRoles
          .filter((r) => !rolesToRemove.some((rtm) => rtm.name === r.name))
          .sort((a, b) => a.priority - b.priority);
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [setRoles]
  );

  return (
    <div className="grid grid-cols-1 gap-2">
      {roles.map((role) => {
        const isSelected = role.name === selectedRole?.name;
        return (
          <Card
            key={role.name}
            className={`bg-zinc-800 ${
              isSelected ? 'shadow-lg shadow-primary-300/50' : null
            }`}
            onPress={() => handleRoleClick(role)}
            isPressable={true}
          >
            <CardBody
              className={`flex flex-col items-center justify-between p-2 ${
                isSelected
                  ? 'bg-primary-100 text-primary-foreground'
                  : role.color === ColorsOfRoles.RED
                  ? 'bg-red-900'
                  : role.color === ColorsOfRoles.GRAY
                  ? 'bg-gray-800'
                  : role.name === 'Якудза' || role.belongsTo?.name === 'Якудза'
                  ? 'bg-yellow-900'
                  : 'bg-black'
              }`}
            >
              <div className="flex flex-row min-w-[100%]">
                <div className={`flex flex-col justify-between w-full`}>
                  <div className={`flex flex-row justify-between px-2 flex-1`}>
                    <HelperIconWithHeading
                      heading={role.name}
                      onHelperClick={() => {
                        onHelperClick(role);
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div>
                      {Array.from(role.players).map((p) => {
                        return (
                          <Chip
                            key={p.nickname}
                            color="default"
                            size="md"
                            className="m-1"
                            startContent={
                              <span className="p-1">
                                #{p.id} {p.nickname}
                              </span>
                            }
                            endContent={
                              <>
                                {![...p.attributes].some(
                                  (e) => e instanceof Immunity
                                ) ? (
                                  <Tooltip content="Додати імунітет">
                                    <Button
                                      isIconOnly
                                      size="sm"
                                      variant="light"
                                      color="warning"
                                      onPress={() => handleAddImmunityPlayer(p)}
                                    >
                                      <Icon
                                        icon="lucide:plus"
                                        width={20}
                                        height={20}
                                      />
                                    </Button>
                                  </Tooltip>
                                ) : (
                                  <Tooltip content="Видалити імунітет">
                                    <Button
                                      isIconOnly
                                      size="sm"
                                      variant="light"
                                      color="danger"
                                      onPress={() =>
                                        handleRemoveImmunityPlayer(p)
                                      }
                                    >
                                      <Icon
                                        icon="lucide:minus"
                                        width={20}
                                        height={20}
                                      />
                                    </Button>
                                  </Tooltip>
                                )}
                                <Button
                                  isIconOnly
                                  size="sm"
                                  variant="light"
                                  color="danger"
                                  onPress={() =>
                                    handlePlayerRemoveFromRole(p, role)
                                  }
                                >
                                  <Icon
                                    icon="lucide:x"
                                    width={20}
                                    height={20}
                                  />
                                </Button>
                              </>
                            }
                          ></Chip>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-center min-h-[80px]">
                  <span className="font-bold flex-1">{role.priority}</span>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="danger"
                    onPress={() => handleRemoveRole(role)}
                    className="self-center"
                  >
                    <Icon icon="lucide:x" width={20} height={20} />
                  </Button>
                  <div className="flex-1"></div>
                </div>
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
});

export default SelectedRoles;
