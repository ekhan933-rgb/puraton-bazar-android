export const AD_FAVORITES_EVENT = 'pb-favorites-changed';

export function getFavorites(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('pb_favorites') || '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().includes(id);
}

export function toggleFavorite(id: string): boolean {
  const favs = getFavorites();
  const added = !favs.includes(id);
  const next = added ? [...favs, id] : favs.filter((f) => f !== id);
  try {
    localStorage.setItem('pb_favorites', JSON.stringify(next));
  } catch {
    // Storage may be disabled or full; keep the current UI interaction safe.
  }
  window.dispatchEvent(new Event(AD_FAVORITES_EVENT));
  return added;
}
