export function buildOverpassQuery(
  lat: number,
  lng: number,
  amenityType: string,
  radiusMeters: number
): string {
  const filters = getOverpassFilters(amenityType);
  return `
[out:json][timeout:25];
(
  ${filters.map((f) => `node[${f}](around:${radiusMeters},${lat},${lng});`).join('\n  ')}
  ${filters.map((f) => `way[${f}](around:${radiusMeters},${lat},${lng});`).join('\n  ')}
);
out body center ${50};
  `.trim();
}

function getOverpassFilters(type: string): string[] {
  const map: Record<string, string[]> = {
    hotel: ['"tourism"="hotel"', '"tourism"="hostel"', '"tourism"="guest_house"'],
    restaurant: ['"amenity"="restaurant"', '"amenity"="cafe"', '"amenity"="fast_food"'],
    tourism: ['"tourism"~"museum|attraction|viewpoint|artwork|gallery"'],
    temple: ['"amenity"="place_of_worship"'],
    museum: ['"tourism"="museum"', '"amenity"="arts_centre"'],
    shopping: ['"shop"~"mall|market|bazaar|clothes|jewellery"', '"amenity"="marketplace"'],
    hospital: ['"amenity"="hospital"', '"amenity"="clinic"'],
    atm: ['"amenity"="atm"', '"amenity"="bank"'],
    hidden_gem: [
      '"tourism"~"artwork|viewpoint|ruins"',
      '"historic"~"archaeological_site|memorial|monument"',
    ],
  };
  return map[type] ?? [`"amenity"="${type}"`];
}
