import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plane, Train, Hotel, RefreshCw, TrendingDown } from 'lucide-react';
import api from '../../api/axios.js';
import { formatINR } from '../../utils/formatCurrency.js';
import type { FlightOption, TrainOption, HotelOption, PriceSearchResult } from '@roamwise/shared';

interface Props {
  tripId: string;
  from: string;
  to: string;
  cityCode: string;
  date: string;
  checkIn: string;
  checkOut: string;
}

export function PriceComparison({ from, to, cityCode, date, checkIn, checkOut }: Props) {
  const [tab, setTab] = useState<'flights' | 'trains' | 'hotels'>('flights');
  const [forceBust, setForceBust] = useState(false);

  const flightsQuery = useQuery<PriceSearchResult<FlightOption>>({
    queryKey: ['prices', 'flights', from, to, date, forceBust],
    queryFn: async () => {
      const { data } = await api.get<{ data: PriceSearchResult<FlightOption> }>('/prices/flights', {
        params: { from, to, date, force: forceBust ? 'true' : undefined },
      });
      return data.data;
    },
    enabled: !!(from && to && date),
    staleTime: 1000 * 60 * 15,
  });

  const trainsQuery = useQuery<PriceSearchResult<TrainOption>>({
    queryKey: ['prices', 'trains', from, to, date, forceBust],
    queryFn: async () => {
      const { data } = await api.get<{ data: PriceSearchResult<TrainOption> }>('/prices/trains', {
        params: { from, to, date, force: forceBust ? 'true' : undefined },
      });
      return data.data;
    },
    enabled: !!(from && to && date),
    staleTime: 1000 * 60 * 15,
  });

  const hotelsQuery = useQuery<PriceSearchResult<HotelOption>>({
    queryKey: ['prices', 'hotels', cityCode, checkIn, checkOut, forceBust],
    queryFn: async () => {
      const { data } = await api.get<{ data: PriceSearchResult<HotelOption> }>('/prices/hotels', {
        params: { city: cityCode, checkin: checkIn, checkout: checkOut, force: forceBust ? 'true' : undefined },
      });
      return data.data;
    },
    enabled: !!(cityCode && checkIn && checkOut),
    staleTime: 1000 * 60 * 15,
  });

  const tabs = [
    { id: 'flights', label: 'Flights', icon: Plane, query: flightsQuery },
    { id: 'trains', label: 'Trains', icon: Train, query: trainsQuery },
    { id: 'hotels', label: 'Hotels', icon: Hotel, query: hotelsQuery },
  ] as const;

  const activeQuery = tabs.find((t) => t.id === tab)?.query;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setForceBust((v) => !v)}
          className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          title="Refresh prices"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${activeQuery?.isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeQuery?.isLoading && (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        )}

        {activeQuery?.data && (
          <>
            {activeQuery.data.averagePrice && (
              <div className="flex items-center gap-2 mb-3 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 rounded-lg">
                <TrendingDown className="w-3.5 h-3.5" />
                Average: {formatINR(activeQuery.data.averagePrice)} · Cheapest on{' '}
                <span className="font-semibold capitalize">{activeQuery.data.cheapestSource}</span>
              </div>
            )}

            {tab === 'flights' && <FlightTable flights={(activeQuery.data as PriceSearchResult<FlightOption>).results} />}
            {tab === 'trains' && <TrainTable trains={(activeQuery.data as PriceSearchResult<TrainOption>).results} />}
            {tab === 'hotels' && <HotelTable hotels={(activeQuery.data as PriceSearchResult<HotelOption>).results} />}

            {activeQuery.data.results.length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-8">
                No results found. Check API credentials or try different dates.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function FlightTable({ flights }: { flights: FlightOption[] }) {
  return (
    <div className="space-y-2">
      {flights.map((f) => (
        <div key={f.id} className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold">{f.airline} {f.flightNo}</span>
              <span className="text-xs text-muted-foreground ml-2">{f.stops === 0 ? 'Non-stop' : `${f.stops} stop`}</span>
            </div>
            <span className="text-base font-bold text-primary">{formatINR(f.price)}</span>
          </div>
          <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
            <span>{f.departure?.slice(11, 16)} → {f.arrival?.slice(11, 16)}</span>
            <span>{Math.floor(f.duration / 60)}h {f.duration % 60}m</span>
            <span className="capitalize bg-muted px-1.5 py-0.5 rounded">{f.source}</span>
          </div>
          {f.deepLink && (
            <a href={f.deepLink} target="_blank" rel="noopener noreferrer"
              className="block mt-2 text-xs text-primary hover:underline">Book →</a>
          )}
        </div>
      ))}
    </div>
  );
}

function TrainTable({ trains }: { trains: TrainOption[] }) {
  return (
    <div className="space-y-2">
      {trains.map((t) => (
        <div key={t.id} className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold">{t.trainName}</span>
              <span className="text-xs text-muted-foreground ml-2">#{t.trainNo}</span>
            </div>
            <span className="text-xs font-medium text-emerald-600">{t.availability}</span>
          </div>
          <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
            <span>{t.departure} → {t.arrival}</span>
            <span>{Math.floor(t.duration / 60)}h {t.duration % 60}m</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {t.price.sleeper && <span className="text-xs bg-muted px-2 py-0.5 rounded">SL: {formatINR(t.price.sleeper)}</span>}
            {t.price.ac3 && <span className="text-xs bg-muted px-2 py-0.5 rounded">3A: {formatINR(t.price.ac3)}</span>}
            {t.price.ac2 && <span className="text-xs bg-muted px-2 py-0.5 rounded">2A: {formatINR(t.price.ac2)}</span>}
            {t.price.ac1 && <span className="text-xs bg-muted px-2 py-0.5 rounded">1A: {formatINR(t.price.ac1)}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function HotelTable({ hotels }: { hotels: HotelOption[] }) {
  return (
    <div className="space-y-2">
      {hotels.map((h) => (
        <div key={h.id} className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold">{h.name}</span>
              {h.starRating > 0 && (
                <span className="text-xs text-amber-500 ml-1">{'★'.repeat(h.starRating)}</span>
              )}
            </div>
            <div className="text-right">
              <span className="text-base font-bold text-primary">{formatINR(h.pricePerNight)}</span>
              <span className="text-xs text-muted-foreground">/night</span>
            </div>
          </div>
          {h.address && <p className="text-xs text-muted-foreground mt-0.5 truncate">{h.address}</p>}
          <div className="flex items-center justify-between mt-1">
            <span className="capitalize text-xs bg-muted px-1.5 py-0.5 rounded">{h.source}</span>
            {h.deepLink && (
              <a href={h.deepLink} target="_blank" rel="noopener noreferrer"
                className="text-xs text-primary hover:underline">Book →</a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
