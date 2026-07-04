import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Expense } from '../models/Expense.model.js';
import { Trip } from '../models/Trip.model.js';
import { generateText } from '../services/ai/ollama.service.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

const router = Router({ mergeParams: true });
router.use(asyncHandler(authMiddleware));

router.get('/:tripId/expenses', asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  const expenses = await Expense.find({ tripId: req.params.tripId }).sort({ date: -1 });
  res.json({ success: true, data: expenses });
}));

router.post('/:tripId/expenses', asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  const expense = await Expense.create({ ...req.body, tripId: req.params.tripId });
  res.status(201).json({ success: true, data: expense });
}));

router.put('/:tripId/expenses/:expId', asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  const expense = await Expense.findByIdAndUpdate(req.params.expId, req.body, { new: true });
  if (!expense) throw ApiError.notFound('Expense not found');
  res.json({ success: true, data: expense });
}));

router.delete('/:tripId/expenses/:expId', asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  await Expense.findByIdAndDelete(req.params.expId);
  res.json({ success: true, data: null });
}));

router.post('/:tripId/optimize-budget', asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');

  const expenses = await Expense.find({ tripId: req.params.tripId });
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const overBy = totalSpent - trip.budget;

  const prompt = `You are a travel budget optimizer for Indian trips.
Trip: ${trip.destination}, Budget: ₹${trip.budget.toLocaleString('en-IN')}, Current total: ₹${totalSpent.toLocaleString('en-IN')}
${overBy > 0 ? `Over budget by ₹${overBy.toLocaleString('en-IN')}` : `Under budget by ₹${Math.abs(overBy).toLocaleString('en-IN')}`}

Expenses:
${expenses.map((e) => `- ${e.category}: ₹${e.amount} (${e.description})`).join('\n')}

Provide 3 specific, actionable money-saving suggestions in JSON:
{ "suggestions": [{ "category": "hotel|food|transport|activities", "currentAmount": 0, "suggestedAmount": 0, "saving": 0, "action": "description of what to do" }] }`;

  const raw = await generateText(prompt, env.OLLAMA_INTENT_MODEL, 'intent');
  const match = raw.match(/\{[\s\S]*\}/);
  const suggestions = match ? JSON.parse(match[0]) : { suggestions: [] };

  res.json({ success: true, data: { totalSpent, budget: trip.budget, overBy, ...suggestions } });
}));

export default router;
