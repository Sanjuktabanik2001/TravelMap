import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
  tripId: mongoose.Types.ObjectId;
  category: 'hotel' | 'food' | 'transport' | 'activities' | 'shopping' | 'buffer' | 'other';
  amount: number;
  description: string;
  date: Date;
  source: 'amadeus' | 'user_input' | 'ai_estimate';
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    category: {
      type: String,
      enum: ['hotel', 'food', 'transport', 'activities', 'shopping', 'buffer', 'other'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    date: { type: Date, default: Date.now },
    source: {
      type: String,
      enum: ['amadeus', 'user_input', 'ai_estimate'],
      default: 'user_input',
    },
  },
  { timestamps: true }
);

export const Expense = mongoose.model<IExpense>('Expense', ExpenseSchema);
