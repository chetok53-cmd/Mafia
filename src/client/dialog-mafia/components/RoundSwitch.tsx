import { VisuallyHidden, useSwitch } from '@heroui/react';
import { Icon } from '@iconify/react';

import type { SwitchProps } from '@heroui/react';

const ThemeSwitch = (props: SwitchProps) => {
  const {
    Component,
    slots,
    isSelected,
    getBaseProps,
    getInputProps,
    getWrapperProps,
  } = useSwitch(props);

  return (
    <div className="flex flex-col justify-center items-center self-end h-full mb-[2px]">
      <Component {...getBaseProps()}>
        <VisuallyHidden>
          <input {...getInputProps()} />
        </VisuallyHidden>
        <div
          {...getWrapperProps()}
          className={slots.wrapper({
            class: [
              'w-9 h-9',
              'flex items-center justify-center',
              'rounded-full bg-default-200 hover:bg-default-300',
            ],
          })}
        >
          {isSelected ? (
            <Icon
              icon="ph:arrow-counter-clockwise-bold"
              width={20}
              height={20}
            />
          ) : (
            <Icon icon="ph:arrow-clockwise-bold" width={20} height={20} />
          )}
        </div>
      </Component>
    </div>
  );
};

export default ThemeSwitch;
