import { useState } from 'react';
import { memoryTags, type MoodId } from '../types';

interface Props {
  mood: MoodId;
  onBack: () => void;
  onSubmit: (placeRating: number, serviceRating: number, tags: string[], text: string) => void;
}

function StarRow({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const [hover, setHover] = useState(0);
  const display = hover || value;
  return (
    <div className="mb-5">
      <p className="text-center text-white/60 text-sm font-medium mb-2">{label}</p>
      <div className="flex justify-center gap-1.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            className="text-3xl leading-none transition-transform active:scale-90"
            style={{
              filter: s <= display ? 'none' : 'grayscale(1) opacity(0.35)',
            }}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(s)}
          >
            ⭐
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ReviewScreen({ onBack, onSubmit }: Props) {
  const [placeRating, setPlaceRating] = useState(4);
  const [serviceRating, setServiceRating] = useState(4);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [text, setText] = useState('');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="flex flex-col h-full relative px-5 pt-5 pb-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-4 fade-up shrink-0">
        <button className="back-btn" onClick={onBack} aria-label="Назад">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className="text-white/50 text-sm font-bold tracking-wide">ОТЗЫВ</div>
        <div className="w-10" />
      </div>

      <h1
        className="text-center text-[1.5rem] font-extrabold tracking-wide mb-6 fade-up"
        style={{ textShadow: '0 2px 16px rgba(0,0,0,0.4)' }}
      >
        КАК ПРОШЁЛ ВЕЧЕР?
      </h1>

      <div className="settings-card p-5 mb-4 fade-up">
        <StarRow value={placeRating} onChange={setPlaceRating} label="Оценка места" />
        <StarRow value={serviceRating} onChange={setServiceRating} label="Оценка подбора (приложение)" />

        <p className="text-white/50 text-xs font-bold tracking-widest mb-2 text-center">ВПЕЧАТЛЕНИЯ</p>
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {memoryTags.map((tag) => {
            const on = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wide"
                style={{
                  background: on ? 'rgba(236,72,153,0.35)' : 'rgba(255,255,255,0.06)',
                  border: on ? '1px solid rgba(236,72,153,0.6)' : '1px solid rgba(255,255,255,0.1)',
                  color: 'white',
                }}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 200))}
          placeholder="Комментарий (необязательно)"
          rows={3}
          className="w-full rounded-xl px-3 py-2 text-sm text-white bg-white/5 border border-white/10 outline-none resize-none"
        />
        <p className="text-right text-white/30 text-xs mt-1">{text.length}/200</p>
      </div>

      <button
        className="cta-btn mt-auto"
        onClick={() => onSubmit(placeRating, serviceRating, selectedTags, text)}
      >
        ОТПРАВИТЬ
      </button>
    </div>
  );
}
