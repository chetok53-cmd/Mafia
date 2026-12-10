/* eslint-disable import/prefer-default-export */
import { Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import React from 'react';

interface StopwatchDisplayProps {
  time: React.MutableRefObject<number>;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export const StopwatchDisplay = React.memo(
  ({ time, isRunning, onStart, onStop, onReset }: StopwatchDisplayProps) => {
    const [localTime, setLocalTime] = React.useState(time.current);

    React.useEffect(() => {
      const id = requestAnimationFrame(function update() {
        setLocalTime(time.current); // обновляем state из ref
        requestAnimationFrame(update);
      });
      return () => cancelAnimationFrame(id);
    }, [time]);
    const formatTime = () => {
      const minutes = Math.floor(localTime / 60000);
      const seconds = Math.floor((localTime % 60000) / 1000);
      const milliseconds = Math.floor((localTime % 1000) / 10);

      return {
        minutes: minutes.toString().padStart(2, '0'),
        seconds: seconds.toString().padStart(2, '0'),
        milliseconds: milliseconds.toString().padStart(2, '0'),
      };
    };

    const { minutes, seconds, milliseconds } = formatTime();

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="text-4xl font-mono tracking-wider">
          <span>{minutes}</span>
          <span className="text-primary">:</span>
          <span>{seconds}</span>
          <span className="text-primary">.</span>
          <span className="text-lg">{milliseconds}</span>
        </div>

        <div className="flex gap-2">
          <Button
            color={isRunning ? 'warning' : 'primary'}
            variant="shadow"
            size="md"
            onPress={isRunning ? onStop : onStart}
          >
            <Icon
              icon={isRunning ? 'lucide:pause' : 'lucide:play'}
              className="text-xl"
            />
          </Button>

          <Button color="danger" variant="flat" size="md" onPress={onReset}>
            <Icon icon="lucide:refresh-ccw" className="text-xl" />
          </Button>
        </div>
      </div>
    );
  }
);
export default StopwatchDisplay;
