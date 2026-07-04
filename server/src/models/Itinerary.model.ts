import mongoose, { Schema, Document } from 'mongoose';

const PlaceSchema = new Schema(
  {
    placeId: { type: String, required: true },
    osmId: String,
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    category: {
      type: String,
      enum: ['hotel', 'restaurant', 'attraction', 'temple', 'museum', 'shopping', 'transport', 'activity', 'hidden_gem', 'cafe', 'park', 'hospital', 'atm'],
      required: true,
    },
    duration: { type: Number, default: 60 },
    estimatedCost: Number,
    notes: { type: String, default: '' },
    address: String,
    openingHours: String,
    rating: Number,
    imageUrl: String,
    phone: String,
    website: String,
  },
  { _id: false }
);

const DaySchema = new Schema(
  {
    dayNumber: { type: Number, required: true },
    date: { type: String, required: true },
    theme: String,
    places: [PlaceSchema],
    totalEstimatedCost: { type: Number, default: 0 },
    travelMode: {
      type: String,
      enum: ['walking', 'auto', 'bus', 'taxi', 'metro', 'train'],
      default: 'auto',
    },
    notes: String,
  },
  { _id: false }
);

const PackingItemSchema = new Schema(
  { name: String, items: [String] },
  { _id: false }
);

export interface IItinerary extends Document {
  tripId: mongoose.Types.ObjectId;
  days: typeof DaySchema[];
  totalCost: number;
  packingList: typeof PackingItemSchema[];
  createdAt: Date;
  updatedAt: Date;
}

const ItinerarySchema = new Schema<IItinerary>(
  {
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip', required: true, unique: true, index: true },
    days: [DaySchema],
    totalCost: { type: Number, default: 0 },
    packingList: [PackingItemSchema],
  },
  { timestamps: true }
);

export const Itinerary = mongoose.model<IItinerary>('Itinerary', ItinerarySchema);
