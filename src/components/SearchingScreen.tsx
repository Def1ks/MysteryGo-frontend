import { useEffect, useState } from 'react';

interface Props {
  onDone: () => void | Promise<void>;
}

const phrases = [
  'Ищем идеальное место...',
  'Сверяем рейтинги...',
  'Проверяем атмосферу...',
  'Почти готово...',
];

export default function SearchingScreen({ onDone }: Props) {
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const phraseTimer = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % phrases.length);
    }, 700);

    (async () => {
      // минимум 1.6с анимации + API
      const minDelay = new Promise((r) => setTimeout(r, 1600));
      await Promise.all([minDelay, Promise.resolve(onDone())]);
      if (cancelled) return;
    })();

    return () => {
      cancelled = true;
      clearInterval(phraseTimer);
    };
  }, [onDone]);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 px-5">
      <div className="searching-orb">
        <span style={{ animation: 'spin 2s linear infinite', display: 'inline-block' }}>✨</span>
      </div>
      <div className="text-center">
        <p
          className="text-lg font-semibold transition-all duration-300"
          key={phraseIdx}
          style={{
            animation: 'fadeUp 0.4s ease',
            color: '#F3F4F6',
            textShadow: '0 1px 12px rgba(255,255,255,0.25)',
          }}
        >
          {phrases[phraseIdx]}
        </p>
        <div className="flex gap-1.5 justify-center mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-pink-400"
              style={{
                animation: `bokehFloat 1s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
