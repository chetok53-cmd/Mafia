import React from 'react';
import { Input } from '@heroui/react';
import { Icon } from '@iconify/react';

interface RoleSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export const RoleSearch: React.FC<RoleSearchProps> = ({
  searchTerm,
  onSearchChange,
}) => {
  return (
    <Input
      isClearable
      className="w-full mb-4"
      size="sm"
      placeholder="Пошук ролей..."
      value={searchTerm}
      onValueChange={onSearchChange}
      startContent={
        <Icon
          icon="lucide:search"
          className="text-default-400"
          width={18}
          height={18}
        />
      }
    />
  );
};

export default RoleSearch;
