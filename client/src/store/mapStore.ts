import { create } from 'zustand';
import type { Place, ItineraryDay } from '@roamwise/shared';

interface MapState {
  places: Place[];
  selectedPlace: Place | null;
  itineraryDays: ItineraryDay[];
  viewCoords: { lat: number; lng: number } | null;
  setPlaces: (places: Place[]) => void;
  setSelectedPlace: (place: Place | null) => void;
  setItineraryDays: (days: ItineraryDay[]) => void;
  flyTo: ((lat: number, lng: number, zoom?: number) => void) | null;
  registerFlyTo: (fn: (lat: number, lng: number, zoom?: number) => void) => void;
}

export const useMapStore = create<MapState>()((set) => ({
  places: [],
  selectedPlace: null,
  itineraryDays: [],
  viewCoords: null,
  flyTo: null,
  setPlaces: (places) => set({ places }),
  setSelectedPlace: (selectedPlace) => set({ selectedPlace }),
  setItineraryDays: (itineraryDays) => set({ itineraryDays }),
  registerFlyTo: (fn) => set({ flyTo: fn }),
}));
