import { useMemo, useState } from 'react';
import {
  MapPin,
  Tag,
  Wallet,
  Footprints,
  Car,
  Phone,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { placeDisplay, type MoodId, type Place, type TransportMode } from '../types';
import { formatTravel, getCategoryCover, resolvePlacePhoto } from '../formatTravel';

interface Props {
  mood: MoodId;
  place: Place;
  transport?: TransportMode;
  rerollsLeft: number;
  onBack: () => void;
  onAnother: () => void;
  onAccept: () => void | Promise<void>;
  onReview?: () => void;
}

const moodMeta: Record<string, { label: string; sub: string; badge: string }> = {
  food: { label: 'ЕДА', sub: 'Вкус вечера', badge: 'mood-badge-food' },
  night: { label: 'НОЧЬ', sub: 'Бары и музыка', badge: 'mood-badge-night' },
  active: { label: 'АКТИВ', sub: 'Движение и игры', badge: 'mood-badge-active' },
  random: { label: 'НАУГАД', sub: 'Сюрприз', badge: 'mood-badge-food' },
};

const VIBE_RU: Record<string, string> = {
  quiet: 'тихо',
  loud: 'громко',
  cozy: 'уютно',
  romantic: 'романтично',
  lively: 'живо',
  chill: 'чилл',
  party: 'тусовка',
  authentic: 'атмосферно',
  modern: 'современно',
  traditional: 'традиционно',
};

function vibeLabel(v: string): string {
  const key = v.trim().toLowerCase();
  return VIBE_RU[key] || (/^[a-z0-9_]+$/i.test(v) ? '' : v);
}

function yandexRouteURL(lat: number, lng: number, transport: TransportMode): string {
  const rtt = transport === 'taxi' ? 'auto' : 'pd';
  return `https://yandex.ru/maps/?rtext=~${lat},${lng}&rtt=${rtt}`;
}

const MUTED = 'rgba(190, 190, 210, 0.9)';

function FactRow({
  icon: Icon,
  children,
  textClass = 'text-white/85 font-semibold',
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string; className?: string }>;
  children: React.ReactNode;
  textClass?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon size={16} strokeWidth={1.75} color={MUTED} className="shrink-0 opacity-80" />
      <span className={textClass}>{children}</span>
    </div>
  );
}

export default function ResultScreen({
  mood,
  place,
  transport = 'walk',
  rerollsLeft,
  onBack,
  onAnother,
  onAccept,
  onReview,
}: Props) {
  const meta = moodMeta[mood] || moodMeta.food;
  const d = placeDisplay(place);
  const [revealed, setRevealed] = useState(false);

  const cover = useMemo(() => getCategoryCover(place.category), [place.category]);
  const initialSrc = useMemo(
    () => resolvePlacePhoto(place.photo_url, place.category),
    [place.photo_url, place.category]
  );
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [imgLoaded, setImgLoaded] = useState(false);

  const TravelIcon = transport === 'taxi' ? Car : Footprints;
  const travelText = formatTravel(place.travel_minutes, place.distance_km);
  const vibeChips = (place.vibes || []).map(vibeLabel).filter(Boolean).slice(0, 3);

  const handleReveal = async () => {
    await onAccept();
    setRevealed(true);
  };

  /* ——— Секрет: без фото, без эмодзи ——— */
  if (!revealed) {
    return (
      <div className="flex flex-col h-full relative px-5 pt-5 pb-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-4 fade-up shrink-0">
          <button className="back-btn" onClick={onBack} aria-label="Назад">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className={`mood-badge ${meta.badge}`}>
            <div className="text-[0.85rem] font-extrabold leading-none">{meta.label}</div>
            <div className="text-[0.65rem] font-medium opacity-80 leading-none mt-0.5">{meta.sub}</div>
          </div>
          <div className="w-10" />
        </div>

        <h1
          className="text-center text-[1.5rem] font-extrabold tracking-wide mb-5 fade-up shrink-0"
          style={{ animationDelay: '0.05s', textShadow: '0 2px 16px rgba(0,0,0,0.4)' }}
        >
          МЕСТО НАЙДЕНО
        </h1>

        <div className="place-card fade-up mb-5 shrink-0 p-5" style={{ animationDelay: '0.1s' }}>
          <div className="flex flex-col items-center text-center gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(236,72,153,0.25))',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <HelpCircle size={34} strokeWidth={1.5} color="rgba(220,220,240,0.95)" />
            </div>
            <p className="text-white/50 text-sm font-medium tracking-wide">СЕКРЕТНОЕ МЕСТО</p>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {(place.district || d.district) && (
                <FactRow icon={MapPin}>{place.district || d.district}</FactRow>
              )}
              {d.format && d.format !== '—' && (
                <FactRow icon={Tag} textClass="text-white/75 font-medium">
                  {d.format}
                </FactRow>
              )}
              <FactRow icon={Wallet} textClass="text-orange-300 font-semibold">
                ~{place.avg_check} ₽
              </FactRow>
              {travelText && (
                <FactRow icon={TravelIcon} textClass="text-cyan-300 font-semibold">
                  {travelText}
                </FactRow>
              )}
            </div>

            {place.description && (
              <p className="text-white/55 text-sm leading-relaxed text-left w-full line-clamp-2">
                {place.description}
              </p>
            )}
            {vibeChips.length > 0 && (
              <div className="flex flex-wrap gap-2 w-full">
                {vibeChips.map((v) => (
                  <span key={v} className="place-tag">
                    {v}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-auto shrink-0 fade-up" style={{ animationDelay: '0.2s' }}>
          <button className="cta-btn" onClick={handleReveal}>
            ПРИНИМАЮ ВЫЗОВ! ОТКРЫТЬ МЕСТО
          </button>
          {rerollsLeft > 0 ? (
            <button
              type="button"
              className="w-full py-3.5 rounded-2xl font-bold text-white/90 flex items-center justify-center gap-2"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
              onClick={onAnother}
            >
              <RotateCcw size={16} strokeWidth={1.75} color={MUTED} />
              Другой вариант ({rerollsLeft} ост.)
            </button>
          ) : (
            <p className="text-center text-white/35 text-xs">Лимит перекруток исчерпан</p>
          )}
        </div>
      </div>
    );
  }

  /* ——— Раскрыто: фото или webp-обложка категории ——— */
  return (
    <div className="flex flex-col h-full relative px-5 pt-5 pb-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-4 fade-up shrink-0">
        <button className="back-btn" onClick={onBack} aria-label="Назад">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className={`mood-badge ${meta.badge}`}>
          <div className="text-[0.85rem] font-extrabold leading-none">{meta.label}</div>
          <div className="text-[0.65rem] font-medium opacity-80 leading-none mt-0.5">{meta.sub}</div>
        </div>
        <div className="w-10" />
      </div>

      <h1
        className="text-center text-[1.6rem] font-extrabold tracking-wide mb-5 fade-up shrink-0"
        style={{ animationDelay: '0.05s', textShadow: '0 2px 16px rgba(0,0,0,0.4)' }}
      >
        ТВОЁ МЕСТО ГОТОВО!
      </h1>

      <div className="place-card fade-up mb-5 shrink-0" style={{ animationDelay: '0.1s' }}>
        <div className="relative overflow-hidden" style={{ height: 190 }}>
          {!imgLoaded && (
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(135deg, rgba(30,20,50,0.95), rgba(20,15,40,0.98))',
              }}
            />
          )}
          <img
            src={imgSrc}
            alt=""
            className="place-image"
            style={{
              height: 190,
              width: '100%',
              objectFit: 'cover',
              opacity: imgLoaded ? 1 : 0,
              transition: 'opacity 0.35s',
            }}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              if (imgSrc !== cover) {
                setImgLoaded(false);
                setImgSrc(cover);
              } else {
                setImgLoaded(true);
              }
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 pointer-events-none"
            style={{
              height: 80,
              background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
            }}
          />
          <div
            className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{
              background: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            <span className="text-yellow-400 text-sm font-bold">★</span>
            <span className="font-bold text-sm">{Number(d.rating).toFixed(1)}</span>
          </div>
        </div>

        <div className="p-4">
          <h2 className="text-xl font-extrabold mb-1">{d.name}</h2>
          <p className="text-white/50 text-sm mb-3">
            {d.format} · {d.district}
          </p>

          <div className="flex flex-col gap-2 mb-3">
            <FactRow icon={MapPin} textClass="text-white/80">
              {d.address}
            </FactRow>
            {place.phone && (
              <FactRow icon={Phone} textClass="text-orange-300 font-semibold">
                <a href={`tel:${place.phone}`} className="text-orange-300 font-semibold">
                  {d.phone}
                </a>
              </FactRow>
            )}
            {travelText && (
              <FactRow icon={TravelIcon} textClass="text-cyan-300 font-semibold">
                {travelText}
              </FactRow>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mb-3.5">
            <span className="place-tag">~{place.avg_check} ₽</span>
            <span className="place-tag">{d.hours}</span>
            {vibeChips.map((v) => (
              <span key={v} className="place-tag">
                {v}
              </span>
            ))}
          </div>

          {place.description && (
            <p className="text-white/45 text-sm leading-relaxed mb-2">{place.description}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-auto shrink-0 fade-up" style={{ animationDelay: '0.2s' }}>
        <a
          className="cta-btn text-center no-underline"
          href={yandexRouteURL(place.lat, place.lng, transport)}
          target="_blank"
          rel="noopener noreferrer"
        >
          ПОСТРОИТЬ МАРШРУТ
        </a>
        {rerollsLeft > 0 && (
          <button
            type="button"
            className="w-full py-3.5 rounded-2xl font-bold text-white/90 flex items-center justify-center gap-2"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
            onClick={onAnother}
          >
            <RotateCcw size={16} strokeWidth={1.75} color={MUTED} />
            Другой вариант ({rerollsLeft} ост.)
          </button>
        )}
        {onReview && (
          <button type="button" className="w-full py-2 text-sm text-white/40 font-medium" onClick={onReview}>
            Оставить отзыв (dev)
          </button>
        )}
      </div>
    </div>
  );
}
