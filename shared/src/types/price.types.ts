export type FlightSource = 'amadeus' | 'makemytrip' | 'goibibo' | 'cleartrip' | 'skyscanner';
export type TrainSource = 'railyatri' | 'confirmtkt' | 'irctc';
export type HotelSource = 'amadeus' | 'makemytrip' | 'booking' | 'oyo' | 'agoda';
export type FlightClass = 'economy' | 'business' | 'first';
export type TrainAvailability = 'AVAILABLE' | 'WL' | 'RAC' | 'REGRET';

export interface FlightOption {
  id: string;
  airline: string;
  airlineCode: string;
  flightNo: string;
  departure: string;
  arrival: string;
  duration: number;
  price: number;
  originalPrice?: number;
  source: FlightSource;
  deepLink?: string;
  stops: number;
  class: FlightClass;
  origin: string;
  destination: string;
  date: string;
}

export interface TrainClassPrice {
  sleeper?: number;
  ac3?: number;
  ac2?: number;
  ac1?: number;
  cc?: number;
}

export interface TrainOption {
  id: string;
  trainName: string;
  trainNo: string;
  departure: string;
  arrival: string;
  duration: number;
  price: TrainClassPrice;
  availability: TrainAvailability;
  source: TrainSource;
  deepLink?: string;
  origin: string;
  destination: string;
  date: string;
  runsOn: string[];
}

export interface HotelOption {
  id: string;
  name: string;
  starRating: number;
  reviewScore: number;
  reviewCount: number;
  pricePerNight: number;
  totalPrice: number;
  source: HotelSource;
  deepLink?: string;
  lat?: number;
  lng?: number;
  amenities: string[];
  imageUrl?: string;
  address?: string;
  city: string;
}

export interface PriceSearchResult<T> {
  results: T[];
  cachedAt: string;
  expiresAt: string;
  sources: string[];
  cheapestSource?: string;
  averagePrice?: number;
}
