export type PlaceCategory =
  | 'hotel'
  | 'restaurant'
  | 'attraction'
  | 'temple'
  | 'museum'
  | 'shopping'
  | 'transport'
  | 'activity'
  | 'hidden_gem'
  | 'cafe'
  | 'park'
  | 'hospital'
  | 'atm';

export type TravelMode = 'walking' | 'auto' | 'bus' | 'taxi' | 'metro' | 'train';

export interface ItineraryPlace {
  placeId: string;
  osmId?: string;
  name: string;
  lat: number;
  lng: number;
  category: PlaceCategory;
  duration: number;
  estimatedCost?: number;
  notes: string;
  address?: string;
  openingHours?: string;
  rating?: number;
  imageUrl?: string;
  phone?: string;
  website?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  date: string;
  theme?: string;
  places: ItineraryPlace[];
  totalEstimatedCost: number;
  travelMode?: TravelMode;
  notes?: string;
}

export interface Itinerary {
  _id: string;
  tripId: string;
  days: ItineraryDay[];
  totalCost: number;
  packingList?: PackingCategory[];
  createdAt: string;
  updatedAt: string;
}

export interface PackingCategory {
  name: string;
  items: string[];
}
