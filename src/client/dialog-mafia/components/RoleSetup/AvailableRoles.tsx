/* eslint-disable no-nested-ternary */
import React, { useMemo, useCallback, memo } from 'react';
import { Listbox, ListboxItem } from '@heroui/react';
import SuperJson from 'superjson';
import Role from '../../data/roles/role';
import { getRoleRegistry } from '../../data/roles/_RegistryRoles';
import { ColorsOfRoles } from '../../data/enums';
import HelperIconWithHeading from './HeadingWithQuestionMark';

const ROLESSAVE = 'ROLES';

interface Props {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  searchTerm: string; // Add this line
  onHelperClick: (role: Role) => void;
}

const AvailableRoles = memo(function AvailableRoles({
  roles,
  setRoles,
  searchTerm,
  onHelperClick,
}: Props) {
  const [registryRoles] = React.useState(getRoleRegistry());

  const availableRoles = useMemo(() => {
    return Array.from(registryRoles)
      .filter((role) => {
        const [, { rolexmpl }] = role;
        return !roles.some((r) => r.name === rolexmpl.name);
      })
      .sort((a, b) => {
        const [, roleA] = a;
        const [, roleB] = b;
        return roleA.rolexmpl.priority - roleB.rolexmpl.priority;
      })
      .filter(
        ([, { rolexmpl }]) =>
          rolexmpl.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rolexmpl.fraction.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [roles, registryRoles, searchTerm]);

  const handleAddRole = useCallback(
    (role: Role) => {
      const registryRole = registryRoles.get(role.name);
      if (!registryRole) return;

      const { constructor: RoleClass, dependency } = registryRole;

      const newRolesToAdd: Role[] = [];

      if (!dependency) {
        newRolesToAdd.push(new RoleClass());
      } else {
        const existingDepRole = roles.find(
          (r) => r.name === registryRoles.get(dependency!)?.rolexmpl.name
        );

        if (existingDepRole) {
          newRolesToAdd.push(new RoleClass(existingDepRole));
        } else {
          const DepClass = registryRoles.get(dependency!)?.constructor;
          if (!DepClass) return;

          const newDepRole = new DepClass();
          newRolesToAdd.push(newDepRole, new RoleClass(newDepRole));
        }
      }

      setRoles((currentRoles) => {
        const updatedRoles = [...currentRoles, ...newRolesToAdd].sort(
          (a, b) => a.priority - b.priority
        );
        localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
        return updatedRoles;
      });
    },
    [roles, registryRoles, setRoles]
  );

  return (
    <>
      <Listbox
        aria-label="Список доступних ролей"
        onAction={(key) => {
          const role = availableRoles.find(([rname]) => rname === key);
          if (role) {
            handleAddRole(role[1].rolexmpl);
          }
        }}
        variant="light"
        color="primary"
        disallowEmptySelection
        className="p-0 gap-0 divide-y divide-default-200"
        emptyContent={null}
      >
        {availableRoles.map(([name, { rolexmpl, dependency }]) => (
          <ListboxItem
            key={name}
            className={`cursor-pointer hover:bg-primary-100 mb-1  ${
              rolexmpl.color === ColorsOfRoles.RED
                ? 'bg-red-900'
                : rolexmpl.color === ColorsOfRoles.GRAY
                ? 'bg-gray-800'
                : rolexmpl.name === 'Якудза' ||
                  rolexmpl.belongsTo?.name === 'Якудза'
                ? 'bg-yellow-900'
                : 'bg-black'
            }`}
            textValue={rolexmpl.name}
            startContent={
              <div className="flex flex-col justify-center items-start gap-2 w-full">
                <div className="flex flex-row justify-between w-full">
                  <div>
                    <HelperIconWithHeading
                      heading={rolexmpl.name}
                      onHelperClick={() => {
                        onHelperClick(rolexmpl);
                      }}
                    />
                  </div>

                  <span className="font-bold">{rolexmpl.priority}</span>
                </div>

                <div className="flex flex-row justify-between w-full">
                  <div>
                    <span className="font-semi text-small">
                      {rolexmpl.fraction}
                    </span>
                  </div>
                  {dependency ? (
                    <div>
                      <span className="font-small text-small">{'-> '}</span>
                      <span className="text-small text-default-600">
                        {rolexmpl.belongsTo
                          ? rolexmpl.belongsTo.name
                          : registryRoles.get(dependency)!.rolexmpl.name}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            }
            endContent={''}
          ></ListboxItem>
        ))}
      </Listbox>
      {availableRoles.length === 0 && (
        <div className="text-center text-default-400 mt-4">
          {searchTerm ? 'Ролі не знайдено' : 'Всі ролi вже вибрані'}
        </div>
      )}
    </>
  );
});

export default AvailableRoles;
