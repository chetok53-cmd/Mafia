import { Icon } from '@iconify/react';
import { observer } from 'mobx-react-lite';
import { useMemo } from 'react';

interface PlayerFoulsProps {
  fouls: number; // Количество текущих фолов
  variant: string;
}

// eslint-disable-next-line react-refresh/only-export-components
export default observer(function PlayerFoulsOrWarnings({
  fouls,
  variant,
}: PlayerFoulsProps) {
  const f = useMemo(() => {
    return fouls;
  }, [fouls]);
  const maxFouls = 3; // Максимальное количество фолов
  const getVariant = () => {
    if (variant === 'warning') {
      return {
        icon: 'lucide:circle-alert',
        color: `#f5a524`,
      };
    }
    if (variant === 'foul') {
      return {
        icon: 'lucide:triangle-alert',
        color: `#f31260`,
      };
    }
    return { icon: '', color: '' };
  };
  const { icon, color } = getVariant();

  return (
    <>
      {Array.from({ length: maxFouls }).map((_, index) => (
        <Icon
          key={index}
          icon={icon}
          width={12}
          height={12}
          color={index < f ? color : 'gray'}
        />
      ))}
    </>
  );
});
