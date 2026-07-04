export const OVERPASS_TIMEOUT = 25;
export const OVERPASS_MAX_RESULTS = 50;

export const DEFAULT_SEARCH_RADIUS = {
  hotel: 5000,
  restaurant: 3000,
  tourism: 5000,
  temple: 5000,
  hidden_gem: 10000,
};

export const OLLAMA_OPTIONS = {
  intent: { temperature: 0.1, num_ctx: 4096, num_predict: 512 },
  chat: { temperature: 0.7, num_ctx: 16384, num_predict: 4096 },
  memory: { temperature: 0.3, num_ctx: 8192, num_predict: 256 },
  packing: { temperature: 0.4, num_ctx: 4096, num_predict: 1024 },
};

export const WMO_WEATHER_CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mainly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Foggy', icon: '🌫️' },
  48: { label: 'Icy fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Moderate drizzle', icon: '🌦️' },
  55: { label: 'Dense drizzle', icon: '🌧️' },
  61: { label: 'Slight rain', icon: '🌧️' },
  63: { label: 'Moderate rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  71: { label: 'Slight snowfall', icon: '❄️' },
  73: { label: 'Moderate snowfall', icon: '❄️' },
  75: { label: 'Heavy snowfall', icon: '❄️' },
  80: { label: 'Rain showers', icon: '🌦️' },
  81: { label: 'Moderate showers', icon: '🌧️' },
  82: { label: 'Violent showers', icon: '⛈️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️' },
  99: { label: 'Thunderstorm, heavy hail', icon: '⛈️' },
};

export const FEATURES = {
  ENABLE_SCRAPING: process.env.ENABLE_SCRAPING === 'true',
  ENABLE_AI_MEMORY: process.env.ENABLE_AI_MEMORY !== 'false',
  ENABLE_PRICE_COMPARISON: process.env.ENABLE_PRICE_COMPARISON !== 'false',
};

export const DAY_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16',
];
