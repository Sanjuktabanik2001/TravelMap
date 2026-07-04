export type GroupType = 'solo' | 'couple' | 'family' | 'friends' | 'business';
export type TripStatus = 'planning' | 'confirmed' | 'completed' | 'cancelled';
export type TripTravelStyle = 'budget' | 'comfort' | 'luxury' | 'backpacker';

export interface TripCoords {
  lat: number;
  lng: number;
}

export interface Trip {
  _id: string;
  userId: string;
  name: string;
  destination: string;
  destinationCoords: TripCoords;
  startDate: string;
  endDate: string;
  budget: number;
  groupType: GroupType;
  groupSize: number;
  travelStyle: TripTravelStyle;
  status: TripStatus;
  shareToken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripDto {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  groupType: GroupType;
  groupSize: number;
  travelStyle: TripTravelStyle;
}
