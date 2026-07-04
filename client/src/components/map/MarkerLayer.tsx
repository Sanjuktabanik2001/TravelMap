import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '../../store/mapStore.js';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../../config/constants.js';
import type { Place } from '@roamwise/shared';

interface Props {
  map: maplibregl.Map | null;
}

export function MarkerLayer({ map }: Props) {
  const places = useMapStore((s) => s.places);
  const setSelectedPlace = useMapStore((s) => s.setSelectedPlace);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    places.forEach((place) => {
      const el = document.createElement('div');
      el.className = 'cursor-pointer select-none';
      el.style.cssText = `
        width: 32px; height: 32px; border-radius: 50%;
        background: ${CATEGORY_COLORS[place.category] ?? '#6B7280'};
        display: flex; align-items: center; justify-content: center;
        font-size: 14px; border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        transition: transform 0.15s;
      `;
      el.innerHTML = CATEGORY_ICONS[place.category] ?? '📍';
      el.addEventListener('mouseenter', () => (el.style.transform = 'scale(1.2)'));
      el.addEventListener('mouseleave', () => (el.style.transform = 'scale(1)'));
      el.addEventListener('click', () => setSelectedPlace(place));

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([place.lng, place.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 20, closeButton: false }).setHTML(
            `<div class="p-2 min-w-[150px]">
              <div class="font-semibold text-sm">${place.name}</div>
              <div class="text-xs text-gray-500 capitalize">${place.category.replace('_', ' ')}</div>
              ${place.estimatedCost ? `<div class="text-xs mt-1">~₹${place.estimatedCost}</div>` : ''}
            </div>`
          )
        )
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [map, places, setSelectedPlace]);

  return null;
}

export function useMapInstance(): maplibregl.Map | null {
  return null; // Map instance is managed inside MapView via store
}
