import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  tripId: mongoose.Types.ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: {
    tokensUsed?: number;
    model?: string;
    ragContextSnapshot?: string;
  };
  timestamp: Date;
}

const MessageSchema = new Schema<IMessage>({
  tripId: { type: Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  metadata: {
    tokensUsed: Number,
    model: String,
    ragContextSnapshot: String,
  },
  timestamp: { type: Date, default: Date.now },
});

MessageSchema.index({ tripId: 1, timestamp: 1 });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
