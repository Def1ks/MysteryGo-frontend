import { useState } from 'react';
import StoneBlob from './StoneBlob';
import type { MoodId } from '../types';

interface Props {
  onSelectMood: (mood: MoodId) => void;
}

export default function HomeScreen({ onSelectMood }: Props) {
  const [rolling, setRolling] = useState(false);

  const handleRandom = () => {
    setRolling(true);
    setTimeout(() => {
      setRolling(false);
      onSelectMood('random');
    }, 700);
  };

  return (
    <div className="flex flex-col h-full relative px-5 pt-5 pb-6">
      {/* Logo — clean, no extra icons */}
      <div className="logo mb-5 fade-up" style={{ animationDelay: '0s' }}>
        <div className="logo-icon">✦</div>
        MysteryGo
      </div>

      {/* Title */}
      <div className="text-center mb-6 fade-up" style={{ animationDelay: '0.08s' }}>
        <h1
          className="text-[2.15rem] font-extrabold leading-none tracking-wide"
          style={{ textShadow: '0 2px 24px rgba(0,0,0,0.5)' }}
        >
          КУДА СЕГОДНЯ?
        </h1>
        <p className="text-white/45 text-[1.05rem] mt-2.5 font-medium">Выбери настроение</p>
      </div>

      {/* Stones layout matching reference */}
      <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
        {/* Top row: Food left, Night right (offset) */}
        <div className="flex w-full justify-between items-start px-1 gap-2">
          <div
            className="fade-up"
            style={{ animationDelay: '0.15s', width: '52%', flexShrink: 0 }}
          >
            <StoneBlob
              mood="food"
              title="ЕДА"
              subtitle="Вкус вечера"
              onClick={() => onSelectMood('food')}
              style={{ width: '100%', height: '175px' }}
            />
          </div>
          <div
            className="fade-up"
            style={{ animationDelay: '0.25s', width: '48%', flexShrink: 0, marginTop: '28px' }}
          >
            <StoneBlob
              mood="night"
              title="НОЧЬ"
              subtitle="Бары и музыка"
              onClick={() => onSelectMood('night')}
              style={{ width: '100%', height: '165px' }}
            />
          </div>
        </div>

        {/* Active stone — centered below, overlapping slightly */}
        <div
          className="fade-up w-full flex justify-center"
          style={{ animationDelay: '0.35s', marginTop: '-8px' }}
        >
          <StoneBlob
            mood="active"
            title="АКТИВ"
            subtitle="Движение и игры"
            onClick={() => onSelectMood('active')}
            style={{ width: '72%', height: '160px' }}
          />
        </div>
      </div>

      {/* Random dice */}
      <div className="flex flex-col items-center mt-3 fade-up shrink-0" style={{ animationDelay: '0.45s' }}>
       <button
  className={`dice-btn ${rolling ? 'rolling' : ''}`}
  onClick={handleRandom}
  onTouchEnd={(e) => {
    e.preventDefault();     
    handleRandom();
  }}
  aria-label="Случайный выбор"
>
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <rect
              x="3"
              y="3"
              width="26"
              height="26"
              rx="7"
              fill="url(#diceGrad)"
              stroke="rgba(180,220,255,0.6)"
              strokeWidth="1.5"
            />
            <circle cx="11" cy="11" r="2.3" fill="#1a2744" />
            <circle cx="21" cy="11" r="2.3" fill="#1a2744" />
            <circle cx="16" cy="16" r="2.3" fill="#1a2744" />
            <circle cx="11" cy="21" r="2.3" fill="#1a2744" />
            <circle cx="21" cy="21" r="2.3" fill="#1a2744" />
            <defs>
              <linearGradient id="diceGrad" x1="3" y1="3" x2="29" y2="29">
                <stop stopColor="#f0f9ff" />
                <stop offset="0.5" stopColor="#e0f2fe" />
                <stop offset="1" stopColor="#bae6fd" />
              </linearGradient>
            </defs>
          </svg>
        </button>
        <span className="text-white/35 text-[0.7rem] font-bold tracking-[0.3em] mt-2.5">НАУГАД</span>
      </div>
    </div>
  );
}
