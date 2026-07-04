import { useQuery } from '@tanstack/react-query';
import { Thermometer, Droplets } from 'lucide-react';
import api from '../../api/axios.js';
import type { WeatherForecast } from '@roamwise/shared';

interface Props {
  lat: number;
  lng: number;
  days?: number;
}

export function WeatherPanel({ lat, lng, days = 7 }: Props) {
  const { data, isLoading } = useQuery<WeatherForecast>({
    queryKey: ['weather', lat.toFixed(2), lng.toFixed(2), days],
    queryFn: async () => {
      const { data } = await api.get<{ data: WeatherForecast }>('/weather', {
        params: { lat, lng, days },
      });
      return data.data;
    },
    enabled: !!(lat && lng),
    staleTime: 1000 * 60 * 60,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (!data) return <div className="p-4 text-muted-foreground text-sm">Set a destination to see weather.</div>;

  return (
    <div className="p-4 space-y-2">
      <h4 className="text-sm font-semibold mb-3">Weather Forecast</h4>
      {data.days.map((d) => (
        <div key={d.date} className="flex items-center gap-3 bg-card border border-border rounded-lg px-3 py-2">
          <span className="text-xl">{d.weatherIcon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">{d.date}</span>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-0.5 text-red-500">
                  <Thermometer className="w-3 h-3" /> {d.tempMax}°
                </span>
                <span className="flex items-center gap-0.5 text-blue-500">
                  <Thermometer className="w-3 h-3" /> {d.tempMin}°
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <span className="text-xs text-muted-foreground">{d.weatherLabel}</span>
              {d.precipitation > 0 && (
                <span className="flex items-center gap-0.5 text-xs text-blue-400">
                  <Droplets className="w-3 h-3" /> {d.precipitation}mm
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
