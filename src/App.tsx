import { useCallback, useEffect, useRef, useState } from 'react';
import BokehBackground from './components/BokehBackground';
import HomeScreen from './components/HomeScreen';
import SettingsScreen from './components/SettingsScreen';
import SearchingScreen from './components/SearchingScreen';
import ResultScreen from './components/ResultScreen';
import ReviewScreen from './components/ReviewScreen';
import SuccessScreen from './components/SuccessScreen';
import {
  acceptHistory,
  ensureUserLocation,
  getStartFeedback,
  getTelegramId,
  sendFeedback,
  spin,
} from './api';
import {
  moodToApi,
  settingsToTags,
  type CityId,
  type MoodId,
  type Place,
  type Settings,
} from './types';

type Screen = 'home' | 'settings' | 'searching' | 'result' | 'review' | 'success';

const MAX_REROLLS = 2;

const defaultSettings: Settings = {
  budget: 1500,
  company: 3,
  transport: 'walk',
  maxTravelTime: 30,
  noKids: false,
  indoorOnly: false,
  noHookah: false,
  noLoudMusic: false,
  noFastfood: false,
  vegan: false,
  noStrictDressCode: false,
  needSeating: false,
  noExtreme: false,
  noPollution: false,
};

export default function App() {
  const feedbackBoot = useRef(getStartFeedback());
  const [screen, setScreen] = useState<Screen>(() =>
    feedbackBoot.current ? 'review' : 'home'
  );
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [mood, setMood] = useState<MoodId>('food');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [city, setCity] = useState<CityId>(() => {
    try {
      const saved = localStorage.getItem('mysterygo_city');
      if (saved === 'kazan' || saved === 'ufa') return saved;
    } catch {
      /* ignore */
    }
    return 'kazan';
  });
  const [place, setPlace] = useState<Place | null>(null);
  const [historyId, setHistoryId] = useState<number | null>(
    () => feedbackBoot.current?.historyId ?? null
  );
  const [excludeIds, setExcludeIds] = useState<number[]>([]);
  const [rerollsUsed, setRerollsUsed] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [telegramId, setTelegramId] = useState<number | null>(null);
  const [feedbackOnly, setFeedbackOnly] = useState(() => !!feedbackBoot.current);

  useEffect(() => {
    const tg = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            ready: () => void;
            expand: () => void;
            setHeaderColor?: (c: string) => void;
            setBackgroundColor?: (c: string) => void;
          };
        };
      }
    ).Telegram?.WebApp;

    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.('#05051a');
      tg.setBackgroundColor?.('#05051a');
    }

    setTelegramId(getTelegramId());

    // повторно читаем start_param (иногда появляется после ready)
    const fb = getStartFeedback();
    if (fb && !feedbackBoot.current) {
      feedbackBoot.current = fb;
      setHistoryId(fb.historyId);
      setFeedbackOnly(true);
      setScreen('review');
    }
  }, []);

  const navigate = useCallback((to: Screen, dir: 'forward' | 'back' = 'forward') => {
    setDirection(dir);
    setAnimKey((k) => k + 1);
    setScreen(to);
  }, []);

  const handleCityChange = (c: CityId) => {
    setCity(c);
    setExcludeIds([]);
    try {
      localStorage.setItem('mysterygo_city', c);
    } catch {
      /* ignore */
    }
  };

  const handleSelectMood = (m: MoodId) => {
    if (feedbackOnly) return;
    setMood(m);
    setExcludeIds([]);
    setRerollsUsed(0);
    setError(null);
    setFeedbackOnly(false);
    navigate('settings');
    // гео не запрашиваем здесь — только по «Найти моё место», если есть лимит времени
  };

  const handleSearch = () => {
    setError(null);
    navigate('searching');
  };

  const handleSearchDone = useCallback(async () => {
    const tgId = telegramId ?? getTelegramId();
    if (!tgId) {
      setError('Открой приложение из бота Telegram.');
      navigate('settings', 'back');
      return;
    }

    // Гео только если задан лимит времени на дорогу (не «без лимита»)
    let loc: { lat: number; lng: number } | null = null;
    const needGeo = settings.maxTravelTime > 0 && settings.maxTravelTime < 999;
    if (needGeo) {
      loc = await ensureUserLocation(); // отказ/таймаут → null, крутим без координат
    }

    try {
      const res = await spin({
        telegram_id: tgId,
        mood: moodToApi(mood),
        city,
        budget: settings.budget,
        company: settings.company,
        transport: settings.transport,
        max_travel_min: settings.maxTravelTime,
        tags: settingsToTags(settings),
        exclude_place_ids: excludeIds,
        lat: loc?.lat,
        lng: loc?.lng,
      });

      const p = { ...res.place };
      if (res.travel_minutes != null) p.travel_minutes = res.travel_minutes;
      if (res.distance_km != null) p.distance_km = res.distance_km;
      if (p.travel_minutes == null && res.place.travel_minutes != null) {
        p.travel_minutes = res.place.travel_minutes;
      }

      setPlace(p);
      setHistoryId(res.history_id);
      setExcludeIds((ids) => [...ids, res.place.place_id]);
      setError(null);
      navigate('result');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Не удалось найти место';
      setError(msg);
      navigate('settings', 'back');
    }
  }, [mood, settings, city, excludeIds, telegramId, navigate]);

  const handleAcceptChallenge = useCallback(async () => {
    const tgId = telegramId ?? getTelegramId();
    if (!historyId || !tgId) return;
    try {
      await acceptHistory(historyId, tgId);
    } catch (e) {
      console.error('accept', e);
    }
  }, [historyId, telegramId]);

  const handleAnother = () => {
    if (rerollsUsed >= MAX_REROLLS) return;
    setRerollsUsed((n) => n + 1);
    setError(null);
    navigate('searching');
  };

  const handleReviewSubmit = async (
    placeRating: number,
    serviceRating: number,
    tags: string[],
    text: string
  ) => {
    const tgId = telegramId ?? getTelegramId();
    if (historyId && tgId) {
      try {
        await sendFeedback({
          history_id: historyId,
          telegram_id: tgId,
          place_rating: placeRating,
          service_rating: serviceRating,
          tags,
          comment: text || undefined,
          went: true,
        });
      } catch (e) {
        console.error('feedback', e);
      }
    }
    navigate('success');
  };

  const handleSuccessDone = useCallback(() => {
    setExcludeIds([]);
    setPlace(null);
    setHistoryId(null);
    setRerollsUsed(0);
    setFeedbackOnly(false);
    feedbackBoot.current = null;
    navigate('home', 'back');
  }, [navigate]);

  const animClass = direction === 'forward' ? 'screen-enter' : 'screen-enter-back';
  const rerollsLeft = MAX_REROLLS - rerollsUsed;

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <BokehBackground />

        <div className={`screen ${animClass}`} key={`${screen}-${animKey}`}>
          {screen === 'home' && <HomeScreen onSelectMood={handleSelectMood} />}

          {screen === 'settings' && (
            <SettingsScreen
              mood={mood}
              settings={settings}
              onChange={setSettings}
              onBack={() => navigate('home', 'back')}
              onSearch={handleSearch}
              error={error}
              city={city}
              onCityChange={handleCityChange}
            />
          )}

          {screen === 'searching' && <SearchingScreen onDone={handleSearchDone} />}

          {screen === 'result' && place && (
            <ResultScreen
              mood={mood}
              place={place}
              transport={settings.transport}
              rerollsLeft={rerollsLeft}
              onBack={() => navigate('settings', 'back')}
              onAnother={handleAnother}
              onAccept={handleAcceptChallenge}
              onReview={
                import.meta.env.DEV ? () => navigate('review') : undefined
              }
            />
          )}

          {screen === 'review' && (
            <ReviewScreen
              mood={mood}
              onBack={() =>
                feedbackOnly ? navigate('home', 'back') : navigate('result', 'back')
              }
              onSubmit={handleReviewSubmit}
            />
          )}

          {screen === 'success' && <SuccessScreen onDone={handleSuccessDone} />}
        </div>
      </div>
    </div>
  );
}
