/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo } from 'react';
import {
  Card,
  CardBody,
  Button,
  Navbar,
  NavbarContent,
  NavbarItem,
  SharedSelection,
  ScrollShadow,
  useDisclosure,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import SuperJson from 'superjson';
import Role from '../../data/roles/role';
import Player from '../../data/player';
import GameSVC from '../../data/GameSVC';
import {
  getLatestGameState,
  saveGameState,
} from '../../utils/LocalStorageGameSVCSaver';
import SelectedRoles from './SelectedRoles';
import AvailableRoles from './AvailableRoles';
import AvailablePlayers from './AvailablePlayers';
import StartPlayerSelect from './StartPlayerSelect';
import RoleSearch from './role-search';

interface Props {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  nextStep: () => void;
  prevStep: () => void;
  players: (Player | null)[];
  setGameState: React.Dispatch<React.SetStateAction<GameSVC | null>>;
}

const ROLESSAVE = 'ROLES';

export default function RolesSetup({
  roles,
  setRoles,
  nextStep,
  prevStep,
  players,
  setGameState,
}: Props) {
  const [startPlayer, setStartPlayer] = React.useState<SharedSelection>(
    new Set([])
  );
  const [selectedRole, setSelectedRole] = React.useState<Role | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectedModalRole, setSelectedModalrole] = React.useState<Role | null>(
    null
  );

  const memoizedSelectedRoles = useMemo(
    () => (
      <SelectedRoles
        roles={roles}
        setRoles={setRoles}
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        onHelperClick={(role) => {
          setSelectedModalrole(role);
          onOpen();
        }}
      />
    ),
    [roles, selectedRole]
  );

  const memoizedAvailableRoles = useMemo(
    () => (
      <AvailableRoles
        roles={roles}
        setRoles={setRoles}
        searchTerm={searchTerm}
        onHelperClick={(role) => {
          setSelectedModalrole(role);
          onOpen();
        }}
      />
    ),
    [roles, searchTerm]
  );

  const memoizedAvailablePlayers = useMemo(
    () => (
      <AvailablePlayers
        roles={roles}
        setRoles={setRoles}
        players={players}
        selectedRole={selectedRole}
      />
    ),
    [roles, players, selectedRole]
  );

  const handleRemovePlayersFromAllRoles = React.useCallback(() => {
    setRoles((currentRoles) => {
      const updatedRoles = currentRoles.map((r) => {
        r.clearPlayers();
        return r;
      });
      localStorage.setItem(ROLESSAVE, SuperJson.stringify(updatedRoles));
      return updatedRoles;
    });
    setStartPlayer(new Set());
  }, [setRoles]);

  const handleNextStep = React.useCallback(() => {
    const tGameState = new GameSVC(
      roles,
      Number(Array.from(startPlayer)[0]) - 1
    );
    saveGameState(tGameState);
    setGameState(getLatestGameState());
    nextStep();
  }, [roles, startPlayer, setGameState, nextStep]);

  return (
    <>
      <Navbar className="bg-default-100 shadow-4">
        <NavbarContent justify="start">
          <NavbarItem>
            <Button onPress={prevStep} variant="solid" color="primary">
              Попередній крок
            </Button>
          </NavbarItem>
        </NavbarContent>
        <NavbarContent justify="center">
          <NavbarItem>
            <h1 className="font-bold text-xl">Налаштування ролей</h1>
          </NavbarItem>
        </NavbarContent>
        <NavbarContent justify="end">
          <NavbarItem>
            <Button
              onPress={handleNextStep}
              variant="solid"
              color="primary"
              isDisabled={roles.length === 0}
            >
              Наступний крок
            </Button>
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <main className="flex flex-1 gap-4 justify-center mt-4 overflow-hidden">
        <Card className="w-[300px] overflow-hidden">
          <CardBody className="h-full flex flex-col">
            <div className="flex flex-row justify-between items-center gap-2">
              <h2 className="text-md lg:text-xl font-bold mb-4 whitespace-nowrap">
                Усі ролі
              </h2>
              <RoleSearch
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
            </div>

            <ScrollShadow size={20} hideScrollBar className="flex-1">
              {memoizedAvailableRoles}
            </ScrollShadow>
          </CardBody>
        </Card>
        <Card className="w-[600px] overflow-hidden">
          <CardBody className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-md lg:text-xl font-bold whitespace-nowrap">
                Ролi для гри ({roles.length})
              </h2>
              <div className="flex flex-row justify-end flex-grow items-center gap-2 px-4 py-0">
                <StartPlayerSelect
                  roles={roles}
                  startPlayer={startPlayer}
                  setStartPlayer={setStartPlayer}
                />
                <Button
                  className="w-auto"
                  size="sm"
                  color="default"
                  onPress={() => {
                    handleRemovePlayersFromAllRoles();
                    setSelectedRole(null);
                    setRoles([]);
                    setStartPlayer(new Set());
                    localStorage.setItem(ROLESSAVE, SuperJson.stringify([]));
                  }}
                  isIconOnly={true}
                >
                  <Icon
                    icon="lucide:trash-2"
                    className="text-danger-500"
                    width={20}
                    height={20}
                  />
                </Button>
                <Button
                  className="w-auto"
                  size="sm"
                  color="default"
                  onPress={handleRemovePlayersFromAllRoles}
                  isIconOnly={true}
                >
                  <Icon
                    icon="mdi:account-off"
                    className="text-danger-500"
                    width={20}
                    height={20}
                  />
                </Button>
              </div>
            </div>
            <ScrollShadow size={20} hideScrollBar className="flex-1">
              {memoizedSelectedRoles}
            </ScrollShadow>
          </CardBody>
        </Card>
        <Card className="w-[300px] overflow-hidden">
          <CardBody className="h-full flex flex-col">
            <h2 className="text-md lg:text-xl font-bold mb-4">Гравцi</h2>
            <ScrollShadow size={20} hideScrollBar className="flex-1">
              {memoizedAvailablePlayers}
            </ScrollShadow>
          </CardBody>
        </Card>
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">
                  {selectedModalRole ? `${selectedModalRole.name}` : ''}
                </ModalHeader>
                <ModalBody>
                  {selectedModalRole && (
                    <div>{selectedModalRole.description}</div>
                  )}
                </ModalBody>
                <ModalFooter>
                  <Button color="primary" onPress={onClose}>
                    Закрити
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      </main>
    </>
  );
}
