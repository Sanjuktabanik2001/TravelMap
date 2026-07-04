import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CalendarDays, Save } from 'lucide-react';
import { useMapStore } from '../../store/mapStore.js';
import { DayTimeline } from './DayTimeline.js';
import api from '../../api/axios.js';
import type { ItineraryDay, ItineraryPlace } from '@roamwise/shared';

interface Props {
  tripId: string;
}

export function ItineraryPanel({ tripId }: Props) {
  const { itineraryDays, setItineraryDays } = useMapStore();
  const [activeDay, setActiveDay] = useState(1);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.put(`/trips/${tripId}/itinerary`, { days: itineraryDays }),
    onSuccess: () => toast.success('Itinerary saved!'),
    onError: () => toast.error('Failed to save itinerary'),
  });

  const handleReorder = (dayNumber: number, newPlaces: ItineraryPlace[]) => {
    setItineraryDays(
      itineraryDays.map((d) =>
        d.dayNumber === dayNumber ? { ...d, places: newPlaces } : d
      )
    );
  };

  if (!itineraryDays.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-3 p-6">
        <CalendarDays className="w-10 h-10 opacity-30" />
        <div>
          <p className="text-sm font-medium">No itinerary yet</p>
          <p className="text-xs mt-1">Chat with RoamWise AI to generate a day-wise plan</p>
        </div>
      </div>
    );
  }

  const currentDay = itineraryDays.find((d) => d.dayNumber === activeDay) ?? itineraryDays[0];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold">{itineraryDays.length}-Day Itinerary</h3>
        </div>
        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="flex items-center gap-1.5 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          {saveMutation.isPending ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div className="flex gap-1 px-4 pt-3 overflow-x-auto pb-2 shrink-0">
        {itineraryDays.map((d) => (
          <button
            key={d.dayNumber}
            onClick={() => setActiveDay(d.dayNumber)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              activeDay === d.dayNumber
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}
          >
            Day {d.dayNumber}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {currentDay && (
          <DayTimeline day={currentDay as ItineraryDay} onReorder={handleReorder} />
        )}
      </div>
    </div>
  );
}
