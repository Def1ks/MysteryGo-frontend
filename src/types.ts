export type MoodId = 'food' | 'night' | 'active' | 'random';
export type TransportMode = 'walk' | 'taxi';

export const AVAILABLE_CITIES = [
  { id: 'kazan', label: 'Казань' },
  { id: 'ufa', label: 'Уфа' },
] as const;

export type CityId = (typeof AVAILABLE_CITIES)[number]['id'];

export function cityLabel(id: string): string {
  return AVAILABLE_CITIES.find((c) => c.id === id)?.label ?? id;
}

export interface Settings {
  budget: number;
  company: number;
  transport: TransportMode;
  maxTravelTime: number;
  noHookah: boolean;
  noLoudMusic: boolean;
  vegan: boolean;
  indoorOnly: boolean;
}

/** Ответ API / places */
export interface Place {
  place_id: number;
  name: string;
  category: string;
  city: string;
  address: string;
  district?: string | null;
  lat: number;
  lng: number;
  avg_check: number;
  max_group_size: number;
  phone?: string | null;
  photo_url?: string | null;
  format?: string | null;
  description?: string | null;
  open_time?: string | null;
  close_time?: string | null;
  rating: number;
  is_active?: boolean;
  tags?: string[];
  vibes?: string[];
  distance_km?: number | null;
  travel_minutes?: number | null;
}

export interface SpinRequest {
  telegram_id: number;
  mood: string;
  city: string;
  budget: number;
  company: number;
  transport: TransportMode;
  max_travel_min: number;
  tags: string[];
  lat?: number;
  lng?: number;
  exclude_place_ids?: number[];
}

export interface SpinResponse {
  history_id: number;
  place: Place;
  travel_minutes?: number | null;
  distance_km?: number | null;
}

export interface FeedbackRequest {
  history_id: number;
  telegram_id: number;
  place_rating: number;
  service_rating?: number;
  tags: string[];
  comment?: string;
  went?: boolean;
}

export const moods = [
  { id: 'food' as MoodId, title: 'ЕДА', subtitle: 'Вкус вечера', color: 'orange' },
  { id: 'night' as MoodId, title: 'НОЧЬ', subtitle: 'Бары и музыка', color: 'purple' },
  { id: 'active' as MoodId, title: 'АКТИВ', subtitle: 'Движение и игры', color: 'cyan' },
];

export function moodToApi(mood: MoodId): string {
  if (mood === 'food') return 'gastro';
  return mood;
}

/** tags places — словарь как на бэке */
export function settingsToTags(s: Settings): string[] {
  const tags: string[] = [];
  if (s.noHookah) tags.push('no_hookah');
  if (s.noLoudMusic) tags.push('no_loud_music');
  if (s.vegan) tags.push('vegan');
  if (s.indoorOnly) tags.push('indoor');
  return tags;
}

export const ratingLabels: Record<number, string> = {
  1: 'Ужасно 😞',
  2: 'Плохо 😕',
  3: 'Нормально 😐',
  4: 'Очень вкусно! 😋',
  5: 'Восхитительно! 🤩',
};

export const memoryTags = ['ИНТЕРЬЕР', 'СЕРВИС', 'АТМОСФЕРА', 'ЕДА', 'НАСТРОЕНИЕ'];

export function placeDisplay(p: Place) {
  const hours =
    p.open_time && p.close_time
      ? `${String(p.open_time).slice(0, 5)} – ${String(p.close_time).slice(0, 5)}`
      : p.close_time
        ? `До ${String(p.close_time).slice(0, 5)}`
        : 'Часы уточняйте';

  const travel =
    p.travel_minutes != null
      ? `~${p.travel_minutes} мин`
      : null;

  return {
    name: p.name,
    format: p.format || categoryLabel(p.category),
    district: p.district || p.city,
    address: p.address,
    phone: p.phone || '—',
    price: `~${p.avg_check} ₽`,
    hours,
    travel,
    vibe: (p.vibes && p.vibes[0]) || p.description || '—',
    rating: p.rating ?? 0,
    image: p.photo_url || '',
    description: p.description || '',
  };
}

function categoryLabel(c: string): string {
  switch (c) {
    case 'gastro':
      return 'Еда';
    case 'night':
      return 'Ночь';
    case 'active':
      return 'Актив';
    default:
      return c;
  }
}
