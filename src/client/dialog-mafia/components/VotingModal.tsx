import React from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Chip,
  ScrollShadow,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import GameSVC from '../data/GameSVC';
import { Voting } from '../data/enums';

interface VotingModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  game: GameSVC;
}

const VotingModal: React.FC<VotingModalProps> = ({
  isOpen,
  onOpenChange,
  game,
}) => {
  const voting = () => {
    if (game.dayVoting.size === 0 && game.daySecondVoting.size === 0) {
      if (game.prevDaySecondVoting.size > 0) {
        return game.prevDaySecondVoting;
      }

      if (game.prevDayVoting.size > 0) {
        return game.prevDayVoting;
      }
    }
    if (game.daySecondVoting.size > 0) {
      return game.daySecondVoting;
    }
    return game.dayVoting;
  };
  const heading = (): string => {
    if (game.dayVoting.size === 0 && game.daySecondVoting.size === 0) {
      if (game.prevDaySecondVoting.size > 0) {
        return `Попереднє ${Voting.SECOND}`;
      }
      if (game.prevDayVoting.size > 0) {
        return `Попереднє ${Voting.FIRST}`;
      }
    }
    if (game.daySecondVoting.size > 0) {
      return Voting.SECOND;
    }
    return Voting.FIRST;
  };
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="sm"
      className="h-[600px] mx-auto max-h-[90vh]"
    >
      <ModalContent className="">
        <ModalHeader>{heading()}</ModalHeader>
        <ModalBody>
          <ScrollShadow hideScrollBar className="flex flex-col gap-2">
            {Array.from(voting())
              .sort(([, votes1], [, votes2]) => votes2.count - votes1.count) // Сортировка по убыванию голосов
              .map(([id, votes]) => {
                const player = game.getPlayerByid(id);
                if (player)
                  return (
                    <div key={id} className="flex flex-row gap-2">
                      <Chip
                        key={id}
                        size="lg"
                        variant="bordered"
                        startContent={
                          <>
                            #{id} {player.nickname}
                          </>
                        }
                        endContent={
                          <>
                            {Array.from({ length: votes.count }).map(
                              (_, idx) => (
                                <Icon
                                  key={idx}
                                  className="text-danger"
                                  icon="lucide:thumbs-down"
                                  width={21}
                                  height={21}
                                />
                              )
                            )}
                          </>
                        }
                      ></Chip>
                      {votes.diff !== 0 ? (
                        <Chip
                          key={id}
                          size="lg"
                          variant="bordered"
                          startContent={<>Різниця</>}
                          endContent={<> {votes.diff}</>}
                        ></Chip>
                      ) : null}
                    </div>
                  );
                return null;
              })}
          </ScrollShadow>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default VotingModal;
