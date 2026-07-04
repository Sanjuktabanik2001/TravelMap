// eslint-disable-next-line @typescript-eslint/no-require-imports
const AmadeusSDK = require('amadeus');
import { env } from '../../../config/env.js';
import type { FlightOption, HotelOption } from '@roamwise/shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AmadeusClient = any;
let client: AmadeusClient | null = null;

function getAmadeus(): AmadeusClient {
  if (!client) {
    if (!env.AMADEUS_API_KEY || !env.AMADEUS_API_SECRET) {
      throw new Error('Amadeus API credentials not configured');
    }
    const Amadeus = AmadeusSDK.default ?? AmadeusSDK;
    client = new Amadeus({
      clientId: env.AMADEUS_API_KEY,
      clientSecret: env.AMADEUS_API_SECRET,
      hostname: env.AMADEUS_HOSTNAME,
    });
  }
  return client;
}

export async function searchFlights(
  origin: string,
  destination: string,
  date: string,
  adults = 1
): Promise<FlightOption[]> {
  const amadeus = getAmadeus();

  const response = await (amadeus.shopping as any).flightOffersSearch.get({
    originLocationCode: origin,
    destinationLocationCode: destination,
    departureDate: date,
    adults: String(adults),
    currencyCode: 'INR',
    max: '20',
  });

  return (response.data as any[]).map((offer: any, i: number) =>
    normalizeFlightOffer(offer, i)
  );
}

export async function searchHotels(
  cityCode: string,
  checkIn: string,
  checkOut: string,
  adults = 2
): Promise<HotelOption[]> {
  const amadeus = getAmadeus();

  const hotelsResponse = await (amadeus.referenceData.locations as any).hotels.byCity.get({
    cityCode,
  });
  const hotelIds = (hotelsResponse.data as any[]).slice(0, 10).map((h: any) => h.hotelId);

  if (!hotelIds.length) return [];

  const offersResponse = await (amadeus.shopping as any).hotelOffersSearch.get({
    hotelIds: hotelIds.join(','),
    checkInDate: checkIn,
    checkOutDate: checkOut,
    adults: String(adults),
    currencyCode: 'INR',
  });

  return (offersResponse.data as any[]).map((offer: any, i: number) =>
    normalizeHotelOffer(offer, i, cityCode)
  );
}

function normalizeFlightOffer(offer: any, index: number): FlightOption {
  const itinerary = offer.itineraries?.[0];
  const segments = itinerary?.segments ?? [];
  const first = segments[0];
  const last = segments[segments.length - 1];
  const price = offer.price?.grandTotal ? parseFloat(offer.price.grandTotal) : 0;

  return {
    id: offer.id ?? String(index),
    airline: first?.carrierCode ?? 'Unknown',
    airlineCode: first?.carrierCode ?? 'XX',
    flightNo: `${first?.carrierCode ?? ''}${first?.number ?? ''}`,
    departure: first?.departure?.at ?? '',
    arrival: last?.arrival?.at ?? '',
    duration: parseDuration(itinerary?.duration ?? 'PT0H'),
    price,
    source: 'amadeus',
    stops: segments.length - 1,
    class: 'economy',
    origin: first?.departure?.iataCode ?? '',
    destination: last?.arrival?.iataCode ?? '',
    date: first?.departure?.at?.split('T')[0] ?? '',
  };
}

function normalizeHotelOffer(offer: any, index: number, city: string): HotelOption {
  const hotel = offer.hotel;
  const hotelOffer = offer.offers?.[0];
  const price = hotelOffer?.price?.total ? parseFloat(hotelOffer.price.total) : 0;
  const nights =
    hotelOffer?.checkOutDate && hotelOffer?.checkInDate
      ? Math.ceil(
          (new Date(hotelOffer.checkOutDate).getTime() - new Date(hotelOffer.checkInDate).getTime()) /
            86400000
        )
      : 1;

  return {
    id: offer.hotel?.hotelId ?? String(index),
    name: hotel?.name ?? 'Unknown Hotel',
    starRating: hotel?.rating ? parseInt(hotel.rating) : 0,
    reviewScore: 0,
    reviewCount: 0,
    pricePerNight: nights > 0 ? Math.round(price / nights) : price,
    totalPrice: price,
    source: 'amadeus',
    lat: hotel?.latitude,
    lng: hotel?.longitude,
    amenities: hotel?.amenities ?? [],
    address: hotel?.address?.lines?.[0],
    city,
  };
}

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return 0;
  return (parseInt(match[1] ?? '0') * 60) + parseInt(match[2] ?? '0');
}
