export function normalizeLat(lat: number): string {
  return lat.toFixed(2);
}

export function normalizeLng(lng: number): string {
  return lng.toFixed(2);
}

export function coordsCacheKey(lat: number, lng: number): string {
  return `${normalizeLat(lat)}:${normalizeLng(lng)}`;
}
