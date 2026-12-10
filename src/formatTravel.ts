export function formatTravel(
  travelMinutes?: number | null,
  distanceKm?: number | null
): string | null {
  if (distanceKm != null && Number.isFinite(distanceKm) && distanceKm > 50) {
    return 'Другой город';
  }
  if (travelMinutes == null || !Number.isFinite(travelMinutes)) {
    return null;
  }
  if (travelMinutes > 180 && (distanceKm == null || distanceKm > 50)) {
    return 'Другой город';
  }
  let s = `~${Math.round(travelMinutes)} мин`;
  if (distanceKm != null && Number.isFinite(distanceKm) && distanceKm <= 50) {
    s += ` · ${Number(distanceKm).toFixed(1)} км`;
  }
  return s;
}

/** Локальные обложки — только webp, без эмодзи */
export function getCategoryCover(category?: string | null): string {
  const c = (category || '').toLowerCase();
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  if (c === 'night') return `${base}covers/night.webp`;
  if (c === 'active') return `${base}covers/active.webp`;
  return `${base}covers/gastro.webp`;
}

/** Реальное фото или null (тогда берём обложку) */
export function resolvePlacePhoto(
  photoUrl: string | null | undefined,
  category?: string | null
): string {
  const u = (photoUrl || '').trim();
  // только http(s) — не data:, не пустые, не старые svg-заглушки с эмодзи
  if (u.startsWith('http://') || u.startsWith('https://')) {
    return u;
  }
  return getCategoryCover(category);
}
