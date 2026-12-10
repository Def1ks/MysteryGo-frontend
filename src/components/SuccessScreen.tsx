import { useEffect, useMemo } from 'react';

interface Props {
  onDone: () => void;
}

export default function SuccessScreen({ onDone }: Props) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${5 + Math.random() * 90}%`,
        color: ['#f97316', '#ec4899', '#a855f7', '#22d3ee', '#facc15', '#34d399'][
          i % 6
        ],
        delay: `${Math.random() * 0.6}s`,
        duration: `${1.2 + Math.random() * 0.8}s`,
        size: 6 + Math.random() * 8,
      })),
    []
  );

  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-5 relative overflow-hidden">
      {confetti.map((c) => (
        <div
          key={c.id}
          className="confetti"
          style={{
            left: c.left,
            top: '20%',
            background: c.color,
            width: c.size,
            height: c.size,
            animationDelay: c.delay,
            animationDuration: c.duration,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          }}
        />
      ))}

      <div className="success-check">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div className="text-center fade-up">
        <h2 className="text-2xl font-extrabold mb-2">Спасибо за отзыв!</h2>
        <p className="text-white/50 text-sm leading-relaxed">
          Мы учтём твои впечатления
          <br />
          в следующих рекомендациях
        </p>
      </div>
    </div>
  );
}
