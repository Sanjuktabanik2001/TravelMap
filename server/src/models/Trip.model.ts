import mongoose, { Schema, Document } from 'mongoose';

export interface ITrip extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  destination: string;
  destinationCoords: { lat: number; lng: number };
  startDate: Date;
  endDate: Date;
  budget: number;
  groupType: 'solo' | 'couple' | 'family' | 'friends' | 'business';
  groupSize: number;
  travelStyle: 'budget' | 'comfort' | 'luxury' | 'backpacker';
  status: 'planning' | 'confirmed' | 'completed' | 'cancelled';
  shareToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TripSchema = new Schema<ITrip>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    destinationCoords: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    budget: { type: Number, required: true, min: 0 },
    groupType: {
      type: String,
      enum: ['solo', 'couple', 'family', 'friends', 'business'],
      required: true,
    },
    groupSize: { type: Number, required: true, min: 1, max: 50 },
    travelStyle: {
      type: String,
      enum: ['budget', 'comfort', 'luxury', 'backpacker'],
      default: 'comfort',
    },
    status: {
      type: String,
      enum: ['planning', 'confirmed', 'completed', 'cancelled'],
      default: 'planning',
    },
    shareToken: { type: String, sparse: true, unique: true },
  },
  { timestamps: true }
);

export const Trip = mongoose.model<ITrip>('Trip', TripSchema);
