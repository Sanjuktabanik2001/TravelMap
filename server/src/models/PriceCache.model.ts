import mongoose, { Schema, Document } from 'mongoose';

export interface IPriceCache extends Document {
  cacheKey: string;
  data: unknown;
  expiresAt: Date;
}

const PriceCacheSchema = new Schema<IPriceCache>({
  cacheKey: { type: String, required: true, unique: true },
  data: { type: Schema.Types.Mixed, required: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

export const PriceCache = mongoose.model<IPriceCache>('PriceCache', PriceCacheSchema);
