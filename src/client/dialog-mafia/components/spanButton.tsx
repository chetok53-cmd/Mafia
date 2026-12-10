import { forwardRef } from 'react';
import { useButton, Ripple, Spinner } from '@heroui/react';

import type { ButtonProps } from '@heroui/react';

const MyButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    domRef,
    children,
    spinnerSize,
    spinner = <Spinner color="current" size={spinnerSize} />,
    spinnerPlacement,
    startContent,
    endContent,
    isLoading,
    disableRipple,
    getButtonProps,
    getRippleProps,
  } = useButton({
    ref,
    ...props,
  });

  const { ripples, onClear } = getRippleProps();

  return (
    <span ref={domRef} {...getButtonProps()} role="button">
      {startContent}
      {isLoading && spinnerPlacement === 'start' && spinner}
      {children}
      {isLoading && spinnerPlacement === 'end' && spinner}
      {endContent}
      {!disableRipple && <Ripple ripples={ripples} onClear={onClear} />}
    </span>
  );
});

MyButton.displayName = 'MyButton';

export default MyButton;
