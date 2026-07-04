import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Sun, Banknote } from 'lucide-react';
import { PlaceCard } from './PlaceCard.js';
import { formatINR } from '../../utils/formatCurrency.js';
import { DAY_COLORS } from '../../config/constants.js';
import type { ItineraryDay, ItineraryPlace } from '@roamwise/shared';

interface Props {
  day: ItineraryDay;
  onReorder: (dayNumber: number, newPlaces: ItineraryPlace[]) => void;
}

export function DayTimeline({ day, onReorder }: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = ({ active, over }: { active: { id: string }; over: { id: string } | null }) => {
    if (!over || active.id === over.id) return;
    const oldIndex = day.places.findIndex((p) => p.placeId === active.id);
    const newIndex = day.places.findIndex((p) => p.placeId === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorder(day.dayNumber, arrayMove(day.places, oldIndex, newIndex));
    }
  };

  const color = DAY_COLORS[(day.dayNumber - 1) % DAY_COLORS.length];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: color }}>
            {day.dayNumber}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-sm font-semibold">{day.theme ?? `Day ${day.dayNumber}`}</span>
            </div>
            <p className="text-xs text-muted-foreground">{day.date}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Banknote className="w-3.5 h-3.5" />
          {formatINR(day.totalEstimatedCost)}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd as any}>
        <SortableContext
          items={day.places.map((p) => p.placeId)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {day.places.map((place, i) => (
              <PlaceCard key={place.placeId} place={place} index={i} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
