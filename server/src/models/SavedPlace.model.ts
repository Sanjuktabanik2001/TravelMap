import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedPlace extends Document {
  userId: mongoose.Types.ObjectId;
  osmId: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  tags?: Record<string, string>;
  savedAt: Date;
}

const SavedPlaceSchema = new Schema<ISavedPlace>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  osmId: { type: String, required: true },
  name: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  category: { type: String, required: true },
  tags: { type: Schema.Types.Mixed },
  savedAt: { type: Date, default: Date.now },
});

SavedPlaceSchema.index({ userId: 1, osmId: 1 }, { unique: true });

export const SavedPlace = mongoose.model<ISavedPlace>('SavedPlace', SavedPlaceSchema);
