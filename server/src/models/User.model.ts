import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  preferences: {
    vegetarian: boolean;
    budgetRange: 'budget' | 'comfort' | 'luxury';
    travelStyle: 'cultural' | 'adventure' | 'relaxation' | 'mixed';
    accessibility: boolean;
    preferredLanguage: string;
  };
  aiMemory: string;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    preferences: {
      vegetarian: { type: Boolean, default: false },
      budgetRange: { type: String, enum: ['budget', 'comfort', 'luxury'], default: 'comfort' },
      travelStyle: {
        type: String,
        enum: ['cultural', 'adventure', 'relaxation', 'mixed'],
        default: 'mixed',
      },
      accessibility: { type: Boolean, default: false },
      preferredLanguage: { type: String, default: 'en' },
    },
    aiMemory: { type: String, default: '' },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
