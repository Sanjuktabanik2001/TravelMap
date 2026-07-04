import { geocode } from '../maps/nominatim.service.js';
import { queryNearby } from '../maps/overpass.service.js';
import { getForecast } from '../weather/openMeteo.service.js';
import { DEFAULT_SEARCH_RADIUS } from '../../config/constants.js';
import type { ParsedIntent } from './intentParser.service.js';
import type { IUser } from '../../models/User.model.js';
import type { Place } from '@roamwise/shared';

export interface RagContext {
  coords: { lat: number; lng: number } | null;
  contextString: string;
}

export async function buildRagContext(
  intent: ParsedIntent,
  user: Pick<IUser, 'preferences' | 'aiMemory'>
): Promise<RagContext> {
  const coords = await geocode(intent.destination);

  if (!coords) {
    return {
      coords: null,
      contextString: `Destination "${intent.destination}" could not be geocoded. Provide general advice.`,
    };
  }

  const { lat, lng } = coords;
  const days = intent.duration ?? 3;

  const [hotels, restaurants, attractions, temples, weather] = await Promise.allSettled([
    queryNearby(lat, lng, 'hotel', DEFAULT_SEARCH_RADIUS.hotel),
    queryNearby(lat, lng, 'restaurant', DEFAULT_SEARCH_RADIUS.restaurant),
    queryNearby(lat, lng, 'tourism', DEFAULT_SEARCH_RADIUS.tourism),
    queryNearby(lat, lng, 'temple', DEFAULT_SEARCH_RADIUS.temple),
    getForecast(lat, lng, days),
  ]);

  const safeHotels = hotels.status === 'fulfilled' ? hotels.value : [];
  let safeRestaurants = restaurants.status === 'fulfilled' ? restaurants.value : [];
  const safeAttractions = attractions.status === 'fulfilled' ? attractions.value : [];
  const safeTemples = temples.status === 'fulfilled' ? temples.value : [];
  const safeWeather = weather.status === 'fulfilled' ? weather.value : null;

  if (user.preferences.vegetarian) {
    safeRestaurants = safeRestaurants.filter(
      (r) =>
        r.tags?.['diet:vegetarian'] === 'yes' ||
        r.tags?.cuisine?.toLowerCase().includes('vegetarian') ||
        r.tags?.cuisine?.toLowerCase().includes('veg')
    );
  }

  const formatPlace = (p: Place) =>
    `• ${p.name} | ${p.category}${p.cuisine ? ` (${p.cuisine})` : ''}${p.stars ? ` | ${p.stars}★` : ''}${p.openingHours ? ` | ${p.openingHours}` : ''} | (${p.lat.toFixed(4)}, ${p.lng.toFixed(4)})`;

  const weatherBlock = safeWeather
    ? safeWeather.days
        .map(
          (d) =>
            `${d.date}: ${d.weatherIcon} ${d.weatherLabel} | ${d.tempMax}°C / ${d.tempMin}°C | Rain: ${d.precipitation}mm`
        )
        .join('\n')
    : 'Weather data unavailable';

  const contextString = `
=== TRAVEL CONTEXT: ${intent.destination.toUpperCase()} ===

COORDINATES: ${lat.toFixed(4)}, ${lng.toFixed(4)}
TRIP: ${days} days | Budget: ₹${intent.budget?.toLocaleString('en-IN') ?? 'flexible'} total | ${intent.groupType ?? 'group'} (${intent.groupSize ?? 1} people)
DIETARY: ${user.preferences.vegetarian ? 'Vegetarian required' : 'No restriction'}
FOCUS: ${intent.preferences.focusAreas.join(', ') || 'general'}
ACCESSIBILITY: ${user.preferences.accessibility ? 'Required' : 'Not required'}

--- HOTELS (sorted by relevance) ---
${safeHotels.slice(0, 8).map(formatPlace).join('\n') || 'No hotels found in database'}

--- RESTAURANTS ---
${safeRestaurants.slice(0, 10).map(formatPlace).join('\n') || 'No restaurants found in database'}

--- ATTRACTIONS & SIGHTSEEING ---
${safeAttractions.slice(0, 12).map(formatPlace).join('\n') || 'No attractions found in database'}

--- TEMPLES & RELIGIOUS SITES ---
${safeTemples.slice(0, 6).map(formatPlace).join('\n') || 'None found'}

--- ${days}-DAY WEATHER FORECAST ---
${weatherBlock}

--- USER PREFERENCES (from past trips) ---
${user.aiMemory || 'No prior preference data available.'}

=== END CONTEXT ===
`.trim();

  return { coords: { lat, lng }, contextString };
}
