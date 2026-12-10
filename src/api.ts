import type { FeedbackRequest, SpinRequest, SpinResponse } from './types';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
  } catch {
    throw new Error('Нет связи с сервером. Попробуйте позже...');
  }

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) message = String(body.error);
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function getTelegramId(): number | null {
  try {
    const w = window as unknown as {
      Telegram?: { WebApp?: { initDataUnsafe?: { user?: { id?: number } } } };
    };
    const id = w.Telegram?.WebApp?.initDataUnsafe?.user?.id;
    if (typeof id === 'number') return id;
  } catch {
    /* ignore */
  }
  const dev = import.meta.env.VITE_DEV_TELEGRAM_ID;
  if (dev) return Number(dev);
  return null;
}

/** fb_42 или fb_42_went (+ fallback tgWebAppStartParam) */
export function getStartFeedback(): { historyId: number; wentAlready: boolean } | null {
  let sp: string | undefined;
  try {
    const w = window as unknown as {
      Telegram?: { WebApp?: { initDataUnsafe?: { start_param?: string } } };
    };
    sp = w.Telegram?.WebApp?.initDataUnsafe?.start_param;
  } catch {
    /* ignore */
  }
  if (!sp) {
    try {
      const q = new URLSearchParams(window.location.search);
      sp = q.get('tgWebAppStartParam') || q.get('startapp') || undefined;
    } catch {
      /* ignore */
    }
  }
  if (!sp || !sp.startsWith('fb_')) return null;
  const numPart = sp.slice(3).split('_')[0];
  const n = Number(numPart);
  if (!Number.isFinite(n) || n <= 0) return null;
  return { historyId: n, wentAlready: true };
}

/** @deprecated use getStartFeedback */
export function getStartHistoryId(): number | null {
  return getStartFeedback()?.historyId ?? null;
}

export async function acceptHistory(historyId: number, telegramId: number): Promise<void> {
  await request(`/api/history/${historyId}/accept`, {
    method: 'POST',
    body: JSON.stringify({ telegram_id: telegramId }),
  });
}

export type GeoPoint = { lat: number; lng: number };
export type GeoStatus = 'unknown' | 'prompting' | 'granted' | 'denied' | 'unavailable';

const GEO_DENIED_KEY = 'mysterygo_geo_denied';
const GEO_CACHE_KEY = 'mysterygo_geo_cache';
const GEO_CACHE_TTL_MS = 15 * 60 * 1000; // 15 минут

/** Кэш в памяти на сессию — диалог разрешения только 1 раз */
let memoryLoc: GeoPoint | null = null;
let memoryStatus: GeoStatus = 'unknown';
let inflight: Promise<GeoPoint | null> | null = null;

function readCache(): GeoPoint | null {
  if (memoryLoc) return memoryLoc;
  try {
    const raw = sessionStorage.getItem(GEO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { lat: number; lng: number; ts: number };
    if (Date.now() - parsed.ts > GEO_CACHE_TTL_MS) return null;
    memoryLoc = { lat: parsed.lat, lng: parsed.lng };
    memoryStatus = 'granted';
    return memoryLoc;
  } catch {
    return null;
  }
}

function writeCache(loc: GeoPoint) {
  memoryLoc = loc;
  memoryStatus = 'granted';
  try {
    sessionStorage.setItem(
      GEO_CACHE_KEY,
      JSON.stringify({ lat: loc.lat, lng: loc.lng, ts: Date.now() })
    );
    sessionStorage.removeItem(GEO_DENIED_KEY);
  } catch {
    /* ignore */
  }
}

function markDenied() {
  memoryStatus = 'denied';
  memoryLoc = null;
  try {
    sessionStorage.setItem(GEO_DENIED_KEY, '1');
    sessionStorage.removeItem(GEO_CACHE_KEY);
  } catch {
    /* ignore */
  }
}

export function getGeoStatus(): GeoStatus {
  if (memoryStatus !== 'unknown') return memoryStatus;
  try {
    if (sessionStorage.getItem(GEO_DENIED_KEY) === '1') {
      memoryStatus = 'denied';
      return 'denied';
    }
  } catch {
    /* ignore */
  }
  if (readCache()) return 'granted';
  return 'unknown';
}

/** Сырой запрос координат (может показать системный диалог) */
async function fetchLocationRaw(): Promise<GeoPoint | null> {
  // Telegram
  try {
    const tg = (window as unknown as { Telegram?: { WebApp?: any } }).Telegram?.WebApp;
    if (tg?.LocationManager?.getLocation) {
      const loc = await Promise.race([
        new Promise<GeoPoint | null>((resolve) => {
          try {
            tg.LocationManager.getLocation(
              (result: { latitude?: number; longitude?: number }) => {
                if (result?.latitude != null && result?.longitude != null) {
                  resolve({ lat: result.latitude, lng: result.longitude });
                } else resolve(null);
              }
            );
          } catch {
            resolve(null);
          }
        }),
        new Promise<null>((r) => setTimeout(() => r(null), 4000)),
      ]);
      if (loc) return loc;
    }
  } catch {
    /* ignore */
  }

  if (!navigator.geolocation) {
    memoryStatus = 'unavailable';
    return null;
  }

  try {
    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 4000,
        maximumAge: GEO_CACHE_TTL_MS,
      });
    });
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    return null;
  }
}

/**
 * Получить координаты.
 * - Диалог разрешения — максимум 1 раз за сессию
 * - При отказе больше не спрашиваем
 * - При успехе кэш 15 мин
 * - Не блокирует дольше ~4 сек
 */
export async function ensureUserLocation(): Promise<GeoPoint | null> {
  const cached = readCache();
  if (cached) return cached;

  if (getGeoStatus() === 'denied' || getGeoStatus() === 'unavailable') {
    return null;
  }

  // Уже идёт запрос — не открываем второй диалог
  if (inflight) return inflight;

  memoryStatus = 'prompting';
  inflight = (async () => {
    try {
      const loc = await fetchLocationRaw();
      if (loc) {
        writeCache(loc);
        return loc;
      }
      // null = отказ / timeout / нет поддержки
      markDenied();
      return null;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

/** Только из кэша, без нового запроса разрешения */
export function getCachedLocation(): GeoPoint | null {
  return readCache();
}

export async function spin(body: SpinRequest): Promise<SpinResponse> {
  return request<SpinResponse>('/api/spin', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function sendFeedback(body: FeedbackRequest): Promise<void> {
  await request('/api/feedback', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
