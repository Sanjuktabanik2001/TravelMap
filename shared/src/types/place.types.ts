import type { PlaceCategory } from './itinerary.types.js';

export interface Place {
  osmId: string;
  name: string;
  lat: number;
  lng: number;
  category: PlaceCategory;
  address?: string;
  rating?: number;
  reviewCount?: number;
  phone?: string;
  website?: string;
  openingHours?: string;
  imageUrl?: string;
  tags?: Record<string, string>;
  estimatedCost?: number;
  cuisine?: string;
  stars?: number;
}

export interface NearbyPlacesQuery {
  lat: number;
  lng: number;
  category: string;
  radius?: number;
}

export interface GeocodedPlace {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  type?: string;
  country?: string;
  state?: string;
}

export interface SavedPlace extends Place {
  _id: string;
  userId: string;
  savedAt: string;
}
