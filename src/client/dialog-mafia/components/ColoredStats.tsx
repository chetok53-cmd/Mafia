import React from 'react';

type ColoredStatsProps = {
  stats: string;
};

const ColoredStats: React.FC<ColoredStatsProps> = ({ stats }) => {
  const statsRef = React.useRef<HTMLPreElement>(null);

  React.useEffect(() => {
    if (statsRef.current) {
      statsRef.current.scrollTop = statsRef.current.scrollHeight;
    }
  }, [stats]); // Re-run when stats change

  const parseStats = (s: string) => {
    return s.split('\n').map((line, i) => {
      const parts: React.ReactNode[] = [];
      const regex = /\[color:(.+?)\](.*?)\[\/color\]/g;

      let lastIndex = 0;
      let result: RegExpExecArray | null;
      let index = 0;

      // eslint-disable-next-line no-cond-assign
      while ((result = regex.exec(line)) !== null) {
        const [full, color, text] = result;
        const start = result.index;

        if (start > lastIndex) {
          parts.push(
            <span key={`${i}-text-${index}`}>
              {line.slice(lastIndex, start)}
            </span>
          );
          index += 1;
        }

        parts.push(
          <span key={`${i}-color-${index}`} className={`text-${color}-500`}>
            {text}
          </span>
        );
        index += 1;
        lastIndex = start + full.length;
      }

      if (lastIndex < line.length) {
        parts.push(<span key={`${i}-text-end`}>{line.slice(lastIndex)}</span>);
      }

      parts.push(<br key={`${i}-br`} />);
      return <span key={i}>{parts}</span>;
    });
  };

  return (
    <pre
      ref={statsRef}
      className="whitespace-pre-wrap h-full overflow-y-auto overflow-x-hidden p-2 pt-1"
      style={{
        scrollbarWidth: 'thin',
        scrollbarColor: '#3f3f46 #18181b',
      }}
    >
      {parseStats(stats)}
    </pre>
  );
};

export default ColoredStats;
