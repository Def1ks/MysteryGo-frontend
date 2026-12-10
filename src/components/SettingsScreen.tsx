import { useState } from 'react';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import { AVAILABLE_CITIES, cityLabel, type CityId, type MoodId, type Settings, type TransportMode } from '../types';

interface Props {
  mood: MoodId;
  settings: Settings;
  onChange: (s: Settings) => void;
  onBack: () => void;
  onSearch: () => void;
  error?: string | null;
  city: CityId;
  onCityChange: (city: CityId) => void;
}

const moodMeta: Record<string, { label: string; sub: string; badge: string }> = {
  food: { label: 'ЕДА', sub: 'Вкус вечера', badge: 'mood-badge-food' },
  night: { label: 'НОЧЬ', sub: 'Бары и музыка', badge: 'mood-badge-night' },
  active: { label: 'АКТИВ', sub: 'Движение и игры', badge: 'mood-badge-active' },
  random: { label: 'НАУГАД', sub: 'Сюрприз', badge: 'mood-badge-food' },
};

const budgetLabels = ['до 500 ₽', 'до 1000 ₽', 'до 1500 ₽', 'до 2000 ₽', 'до 3000 ₽', 'без лимита'];
const budgetValues = [500, 1000, 1500, 2000, 3000, 10000];
const companyLabels = ['1 чел.', '2 чел.', '3 чел.', '4 чел.', '5 чел.', '6+ чел.'];
const companyValues = [1, 2, 3, 4, 5, 6];
const travelLabels = ['до 15 мин', 'до 30 мин', 'до 45 мин', 'до 60 мин', 'без лимита'];
const travelValues = [15, 30, 45, 60, 999];

function CoinsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="10" cy="14" r="7" fill="#F59E0B" opacity="0.9" />
      <circle cx="10" cy="14" r="5" fill="#FBBF24" />
      <circle cx="10" cy="14" r="3" fill="none" stroke="#B45309" strokeWidth="1" opacity="0.5" />
      <circle cx="15" cy="10" r="7" fill="#F59E0B" />
      <circle cx="15" cy="10" r="5" fill="#FCD34D" />
      <circle cx="15" cy="10" r="3" fill="none" stroke="#B45309" strokeWidth="1" opacity="0.5" />
      <text x="15" y="12.5" textAnchor="middle" fontSize="6" fill="#B45309" fontWeight="bold">₽</text>
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="7" r="3.5" fill="white" opacity="0.95" />
      <path d="M2 19 C2 14.5 5 12.5 9 12.5 C13 12.5 16 14.5 16 19" fill="white" opacity="0.95" />
      <circle cx="17" cy="8" r="2.8" fill="white" opacity="0.7" />
      <path d="M14 19 C14 15.5 15.5 14 18 14 C20.5 14 22 15.5 22 19" fill="white" opacity="0.7" />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13" cy="5" r="2" fill="white" stroke="none" />
      <path d="M10 22l2-6 2 2 3 4" />
      <path d="M7 12l3-3 3 2 2-3" />
    </svg>
  );
}

function TaxiIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 13h18v5H3z" fill="white" opacity="0.25" />
      <path d="M5 13l1.5-5h11L19 13" />
      <circle cx="7.5" cy="18" r="1.5" fill="white" stroke="none" />
      <circle cx="16.5" cy="18" r="1.5" fill="white" stroke="none" />
      <path d="M3 13h18" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function HookahIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 3 v6" />
      <path d="M9 3 h6" />
      <circle cx="12" cy="12" r="2.5" fill="white" stroke="none" />
      <path d="M12 14.5 C8 16 7 19 8 21" />
      <path d="M12 14.5 C16 15 18 17 19 15" />
      <circle cx="20" cy="14" r="1.5" fill="white" stroke="none" opacity="0.6" />
    </svg>
  );
}

function BurgerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M3 10 C3 7 7 5 12 5 C17 5 21 7 21 10 Z" fill="white" opacity="0.9" />
      <rect x="3" y="11" width="18" height="2.5" rx="1" fill="#FCA5A5" />
      <rect x="3" y="14.5" width="18" height="2" rx="0.5" fill="#86EFAC" opacity="0.8" />
      <path d="M3 17.5 C3 19.5 7 21 12 21 C17 21 21 19.5 21 17.5 Z" fill="white" opacity="0.9" />
      <circle cx="8" cy="7.5" r="0.8" fill="#FCA5A5" />
      <circle cx="12" cy="7" r="0.8" fill="#FCA5A5" />
      <circle cx="15.5" cy="8" r="0.8" fill="#FCA5A5" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" fill="white" opacity="0.3" />
      <circle cx="18" cy="16" r="3" fill="white" opacity="0.3" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18 C6 10 12 4 20 4 C20 12 14 18 6 18 Z" fill="white" opacity="0.25" />
      <path d="M6 18 C6 10 12 4 20 4 C20 12 14 18 6 18 Z" />
      <path d="M6 18 L12 12" />
    </svg>
  );
}

function ShirtIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6l4-3h8l4 3v3l-3 1v10H7V10L4 9V6z" fill="white" opacity="0.2" />
      <path d="M4 6l4-3h8l4 3v3l-3 1v10H7V10L4 9V6z" />
    </svg>
  );
}

function SeatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 11v8h2v-4h10v4h2v-8" />
      <path d="M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3" />
    </svg>
  );
}

function ExtremeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="white" opacity="0.25" />
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
    </svg>
  );
}

function PollutionIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M8 16c0-3 2-5 4-5s4 2 4 5" />
      <path d="M6 18c0-4 3-7 6-7s6 3 6 7" opacity="0.6" />
      <circle cx="12" cy="8" r="2" fill="white" opacity="0.4" />
    </svg>
  );
}

function AdultIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="8" r="3.5" fill="white" opacity="0.3" />
      <path d="M6 20c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5" />
      <text x="12" y="9.5" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">18</text>
    </svg>
  );
}

function IndoorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10l9-7 9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1V10z" fill="white" opacity="0.2" />
      <path d="M3 10l9-7 9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1V10z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

type ToggleDef = {
  key: keyof Settings;
  label: string;
  Icon: () => React.ReactElement;
  onBg: string;
};

/** Только 4 жёстких фильтра */
const coreToggles: ToggleDef[] = [
  {
    key: 'noHookah',
    label: 'БЕЗ КАЛЬЯНА',
    Icon: HookahIcon,
    onBg: 'linear-gradient(135deg, #ec4899, #f43f5e)',
  },
  {
    key: 'noLoudMusic',
    label: 'БЕЗ ГРОМКОЙ МУЗЫКИ',
    Icon: MusicIcon,
    onBg: 'linear-gradient(135deg, #ec4899, #e11d48)',
  },
  {
    key: 'vegan',
    label: 'ВЕГАН / ВЕГЕТАРИАНСКОЕ',
    Icon: LeafIcon,
    onBg: 'linear-gradient(135deg, #22c55e, #16a34a)',
  },
  {
    key: 'indoorOnly',
    label: 'ТОЛЬКО ПОМЕЩЕНИЕ',
    Icon: IndoorIcon,
    onBg: 'linear-gradient(135deg, #64748b, #475569)',
  },
];

function getTogglesForMood(_mood: MoodId): ToggleDef[] {
  return coreToggles;
}

export default function SettingsScreen({ mood, settings, onChange, onBack, onSearch, error, city, onCityChange }: Props) {
  const [cityOpen, setCityOpen] = useState(false);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);

  const meta = moodMeta[mood] || moodMeta.food;
  const toggles = getTogglesForMood(mood);

  const budgetIdx = Math.max(0, budgetValues.findIndex((v) => v >= settings.budget));
  const companyIdx = Math.max(0, companyValues.findIndex((v) => v >= settings.company));
  const travelIdx = Math.max(0, travelValues.findIndex((v) => v >= settings.maxTravelTime));

  const setBudget = (idx: number) => onChange({ ...settings, budget: budgetValues[idx] });
  const setCompany = (idx: number) => onChange({ ...settings, company: companyValues[idx] });
  const setTravel = (idx: number) => onChange({ ...settings, maxTravelTime: travelValues[idx] });
  const setTransport = (mode: TransportMode) => onChange({ ...settings, transport: mode });

  const toggle = (key: keyof Settings) => {
    const val = settings[key];
    if (typeof val === 'boolean') onChange({ ...settings, [key]: !val });
  };

  return (
    <div className="flex flex-col h-full relative px-4 pt-5" style={{ overflowX: 'clip' }}>
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-clip pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 fade-up shrink-0">
        <button className="back-btn" onClick={onBack} aria-label="Назад">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className={`mood-badge ${meta.badge}`}>
          <div className="text-[0.85rem] font-extrabold leading-none">{meta.label}</div>
          <div className="text-[0.62rem] font-medium opacity-80 leading-none mt-0.5">{meta.sub}</div>
        </div>
        <div className="w-10" />
      </div>

      <h1
        className="text-center text-[1.65rem] font-extrabold tracking-wide mb-3 fade-up shrink-0"
        style={{ animationDelay: '0.05s', textShadow: '0 2px 16px rgba(0,0,0,0.4)' }}
      >
        НАСТРОЙ ВЕЧЕР
      </h1>

      {/* City */}
      <button
        type="button"
        onClick={() => setCityOpen(true)}
        className="settings-card fade-up shrink-0 mb-3 flex items-center justify-between px-4 py-3 w-full text-left"
        style={{ animationDelay: '0.06s' }}
      >
        <span className="flex items-center gap-2 text-white/90 font-semibold text-[0.95rem]">
          <MapPin size={16} strokeWidth={1.75} color="rgba(180,180,200,0.85)" />
          {cityLabel(city)}
        </span>
        <span className="text-white/40 text-sm font-medium inline-flex items-center gap-1">
          сменить
          <ChevronDown size={14} strokeWidth={1.75} color="rgba(180,180,200,0.7)" />
        </span>
      </button>

      {cityOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ background: 'rgba(0,0,0,0.55)' }}
          onClick={() => setCityOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl px-5 pt-4 pb-8"
            style={{
              background: 'linear-gradient(180deg, #12122a 0%, #0a0a1c 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
            <p className="text-center text-white/50 text-xs font-bold tracking-widest mb-3">ГОРОД</p>
            <div className="flex flex-col gap-2">
              {AVAILABLE_CITIES.map((c) => {
                const active = c.id === city;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onCityChange(c.id);
                      setCityOpen(false);
                    }}
                    className="w-full py-3.5 px-4 rounded-2xl font-bold text-left flex items-center justify-between"
                    style={{
                      background: active ? 'rgba(168,85,247,0.25)' : 'rgba(255,255,255,0.06)',
                      border: active ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={16} strokeWidth={1.75} color="rgba(180,180,200,0.85)" />
                      {c.label}
                    </span>
                    {active && (
                      <Check size={16} strokeWidth={1.75} color="rgba(196,181,253,0.95)" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main filters */}
      <div className="flex flex-col gap-2.5 mb-2.5 shrink-0">
        {/* Budget */}
        <div className="settings-card p-3.5 fade-up" style={{ animationDelay: '0.08s' }}>
          <div className="flex items-center gap-3 mb-2.5">
            <div
              className="setting-icon"
              style={{
                background: 'linear-gradient(135deg, #f97316, #ea580c)',
                boxShadow: '0 0 16px rgba(249,115,22,0.45)',
              }}
            >
              <CoinsIcon />
            </div>
            <span className="font-bold text-[0.8rem] tracking-wide flex-1">БЮДЖЕТ</span>
            <span className="text-orange-400 font-bold text-sm">{budgetLabels[budgetIdx]}</span>
          </div>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={budgetIdx}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="neon-slider"
            style={{
              color: '#f97316',
              background: `linear-gradient(90deg, #f97316 0%, #f97316 ${(budgetIdx / 5) * 100}%, rgba(255,255,255,0.1) ${(budgetIdx / 5) * 100}%)`,
            }}
          />
        </div>

        {/* Company */}
        <div className="settings-card p-3.5 fade-up" style={{ animationDelay: '0.12s' }}>
          <div className="flex items-center gap-3 mb-2.5">
            <div
              className="setting-icon"
              style={{
                background: 'linear-gradient(135deg, #22d3ee, #06b6d4)',
                boxShadow: '0 0 16px rgba(34,211,238,0.45)',
              }}
            >
              <PeopleIcon />
            </div>
            <span className="font-bold text-[0.8rem] tracking-wide flex-1">КОМПАНИЯ</span>
            <span className="text-cyan-400 font-bold text-sm">{companyLabels[companyIdx]}</span>
          </div>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={companyIdx}
            onChange={(e) => setCompany(Number(e.target.value))}
            className="neon-slider"
            style={{
              color: '#22d3ee',
              background: `linear-gradient(90deg, #22d3ee 0%, #22d3ee ${(companyIdx / 5) * 100}%, rgba(255,255,255,0.1) ${(companyIdx / 5) * 100}%)`,
            }}
          />
        </div>

        {/* Transport */}
        <div className="settings-card p-3.5 fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center gap-3 mb-3">
            <div
              className="setting-icon"
              style={{
                background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                boxShadow: '0 0 16px rgba(139,92,246,0.45)',
              }}
            >
              {settings.transport === 'walk' ? <WalkIcon /> : <TaxiIcon />}
            </div>
            <span className="font-bold text-[0.8rem] tracking-wide flex-1">КАК ДОБИРАТЬСЯ</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTransport('walk')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[0.75rem] tracking-wide transition-all"
              style={{
                background:
                  settings.transport === 'walk'
                    ? 'linear-gradient(135deg, #8b5cf6, #7c3aed)'
                    : 'rgba(40,40,70,0.9)',
                boxShadow: settings.transport === 'walk' ? '0 0 14px rgba(139,92,246,0.5)' : 'none',
                color: 'white',
              }}
            >
              <WalkIcon />
              ПЕШКОМ
            </button>
            <button
              type="button"
              onClick={() => setTransport('taxi')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[0.75rem] tracking-wide transition-all"
              style={{
                background:
                  settings.transport === 'taxi'
                    ? 'linear-gradient(135deg, #8b5cf6, #7c3aed)'
                    : 'rgba(40,40,70,0.9)',
                boxShadow: settings.transport === 'taxi' ? '0 0 14px rgba(139,92,246,0.5)' : 'none',
                color: 'white',
              }}
            >
              <TaxiIcon />
              НА ТАКСИ
            </button>
          </div>
        </div>
      </div>

      {/* Spoiler */}
      <button
        type="button"
        onClick={() => setMoreFiltersOpen((v) => !v)}
        className="settings-card fade-up shrink-0 flex items-center justify-between px-4 py-3 w-full text-left mb-2.5"
        style={{ animationDelay: '0.16s' }}
      >
        <span className="font-bold text-[0.8rem] tracking-wide text-white/80">ЕЩЁ ФИЛЬТРЫ</span>
        <span className="text-white/45 text-sm font-medium">
          {moreFiltersOpen ? '▴ свернуть' : '▾ показать'}
        </span>
      </button>

      {moreFiltersOpen && (
        <div className="flex flex-col gap-2.5 mb-2.5 shrink-0">
          {/* Travel time */}
          <div className="settings-card p-3.5 fade-up" style={{ animationDelay: '0.18s' }}>
            <div className="flex items-center gap-3 mb-2.5">
              <div
                className="setting-icon"
                style={{
                  background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                  boxShadow: '0 0 16px rgba(139,92,246,0.45)',
                }}
              >
                <ClockIcon />
              </div>
              <span className="font-bold text-[0.8rem] tracking-wide flex-1">ВРЕМЯ НА ДОРОГУ</span>
              <span className="text-violet-300 font-bold text-sm">{travelLabels[travelIdx]}</span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={travelIdx}
              onChange={(e) => setTravel(Number(e.target.value))}
              className="neon-slider"
              style={{
                color: '#a78bfa',
                background: `linear-gradient(90deg, #a78bfa 0%, #a78bfa ${(travelIdx / 4) * 100}%, rgba(255,255,255,0.1) ${(travelIdx / 4) * 100}%)`,
              }}
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-2 mb-2">
            {toggles.map((t, i) => {
              const isOn = Boolean(settings[t.key]);
              const glowColor = isOn ? 'rgba(236,72,153,0.45)' : 'transparent';
              return (
                <div
                  key={t.key}
                  className="settings-card flex items-center gap-3 px-3.5 py-2.5 fade-up cursor-pointer"
                  style={{ animationDelay: `${0.2 + i * 0.035}s` }}
                  onClick={() => toggle(t.key)}
                >
                  <div
                    className="setting-icon"
                    style={{
                      background: isOn ? t.onBg : 'rgba(40,40,70,0.9)',
                      boxShadow: isOn ? `0 0 14px ${glowColor}` : 'none',
                      transition: 'all 0.3s',
                      width: 38,
                      height: 38,
                    }}
                  >
                    <t.Icon />
                  </div>
                  <span className="font-bold text-[0.78rem] tracking-wide flex-1 leading-tight">{t.label}</span>
                  <div
                    className={`toggle ${isOn ? 'on' : 'off'}`}
                    style={{
                      background: isOn ? 'rgba(236,72,153,0.85)' : 'rgba(50,50,80,0.9)',
                      boxShadow: isOn ? `0 0 12px ${glowColor}` : 'none',
                    }}
                  >
                    <div className="toggle-knob" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

        {/* отступ, чтобы последний тумблер не уезжал под кнопку */}
        <div className="h-4" />
      </div>

      {/* Sticky CTA */}
      <div
        className="sticky bottom-0 z-20 shrink-0 pt-3 fade-up"
        style={{
          animationDelay: '0.45s',
          paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
          background: 'linear-gradient(to top, rgba(5,5,26,0.98) 55%, rgba(5,5,26,0.85) 80%, rgba(5,5,26,0))',
        }}
      >
        {error && (
          <p className="text-center text-pink-400 text-sm mb-3 px-2 leading-snug">{error}</p>
        )}
        <button type="button" className="cta-btn pulse-glow" onClick={onSearch}>
          НАЙТИ МОЁ МЕСТО
        </button>
      </div>
    </div>
  );
}
