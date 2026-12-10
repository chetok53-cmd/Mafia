import React from 'react';
import { Icon } from '@iconify/react';
import MyButton from '../spanButton';

interface HelperIconWithHeadingProps {
  heading: string;
  onHelperClick: () => void;
}

export const HelperIconWithHeading: React.FC<HelperIconWithHeadingProps> = ({
  heading,
  onHelperClick,
}) => {
  return (
    <div className="">
      <span className="font-bold">{heading}</span>
      <MyButton
        isIconOnly
        size="sm"
        variant="light"
        className=""
        onPress={onHelperClick}
        aria-label="Open role information"
        role="button"
        as="span"
      >
        <Icon
          icon="lucide:help-circle"
          className="text-primary-500"
          width="20"
          height="20"
        />
      </MyButton>
    </div>
  );
};
export default HelperIconWithHeading;
