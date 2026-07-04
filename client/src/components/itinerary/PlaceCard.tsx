import { GripVertical, Clock, Banknote, MapPin } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../../config/constants.js';
import { formatINR } from '../../utils/formatCurrency.js';
import { useMapStore } from '../../store/mapStore.js';
import type { ItineraryPlace } from '@roamwise/shared';

interface Props {
  place: ItineraryPlace;
  index: number;
}

export function PlaceCard({ place, index }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: place.placeId,
  });

  const flyTo = useMapStore((s) => s.flyTo);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex gap-2 items-start bg-card border border-border rounded-lg p-3 group"
    >
      <button {...attributes} {...listeners} className="text-muted-foreground/40 hover:text-muted-foreground mt-1 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </button>

      <div
        className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm border-2 border-white shadow"
        style={{ background: CATEGORY_COLORS[place.category] ?? '#6B7280' }}
      >
        {CATEGORY_ICONS[place.category] ?? '📍'}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <p className="text-sm font-medium truncate">{index + 1}. {place.name}</p>
          <button
            onClick={() => flyTo?.(place.lat, place.lng, 15)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MapPin className="w-3.5 h-3.5 text-primary" />
          </button>
        </div>
        <div className="flex gap-3 mt-1">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {place.duration}min
          </span>
          {place.estimatedCost && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Banknote className="w-3 h-3" />
              {formatINR(place.estimatedCost)}
            </span>
          )}
        </div>
        {place.notes && <p className="text-xs text-muted-foreground mt-1 italic">{place.notes}</p>}
      </div>
    </div>
  );
}
