import type { Request, Response } from 'express';
import { Trip } from '../models/Trip.model.js';
import { User } from '../models/User.model.js';
import { Message } from '../models/Message.model.js';
import { parseIntent } from '../services/ai/intentParser.service.js';
import { buildRagContext } from '../services/ai/ragContext.service.js';
import { generateStream } from '../services/ai/ollama.service.js';
import { env } from '../config/env.js';
import type { OllamaMessage } from '../services/ai/ollama.service.js';

const SYSTEM_PROMPT = `You are RoamWise, an expert Indian travel planner. You help users plan trips in India with deep knowledge of local culture, food, transport, and hidden gems.

When given travel context data, use ONLY the places listed — do not invent place names, coordinates, or prices.

Always respond with this EXACT JSON structure (no markdown, no explanation outside the JSON):
{
  "reply": "Conversational response to the user (required)",
  "itinerary": null or array of day objects,
  "places": null or array of place objects to highlight on map,
  "tips": ["array of practical tips"],
  "estimatedCosts": { "hotel": 0, "food": 0, "transport": 0, "activities": 0 }
}

Day object format: { "dayNumber": 1, "date": "YYYY-MM-DD", "theme": "string", "places": [...], "totalEstimatedCost": 0 }
Place object format: { "placeId": "unique", "name": "string", "lat": 0.0, "lng": 0.0, "category": "attraction|hotel|restaurant|temple|museum|hidden_gem", "duration": 60, "estimatedCost": 0, "notes": "string" }

All costs in INR. Respond in a friendly, helpful tone.`;

function sendSSE(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function chatHandler(req: Request, res: Response) {
  const { tripId, message } = req.body as { tripId: string; message: string };

  if (!tripId || !message?.trim()) {
    res.status(400).json({ success: false, message: 'tripId and message are required' });
    return;
  }

  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  try {
    const [trip, user] = await Promise.all([
      Trip.findOne({ _id: tripId, userId: req.user.id }),
      User.findById(req.user.id).select('preferences aiMemory'),
    ]);

    if (!trip) {
      sendSSE(res, 'error', { message: 'Trip not found' });
      res.end();
      return;
    }

    if (!user) {
      sendSSE(res, 'error', { message: 'User not found' });
      res.end();
      return;
    }

    sendSSE(res, 'status', { message: 'Analyzing your request...' });
    const intent = await parseIntent(message, {
      destination: trip.destination,
      budget: trip.budget,
      groupType: trip.groupType,
    });

    sendSSE(res, 'status', { message: 'Fetching destination data...' });
    const ragResult = await buildRagContext(intent, user);

    if (ragResult.coords && trip.destinationCoords.lat === 0) {
      trip.destinationCoords = ragResult.coords;
      await trip.save();
    }

    const history = await Message.find({ tripId }).sort({ timestamp: -1 }).limit(10).lean();

    const messages: OllamaMessage[] = [
      { role: 'system', content: `${SYSTEM_PROMPT}\n\n${ragResult.contextString}` },
      ...history
        .reverse()
        .map((m) => ({ role: m.role as OllamaMessage['role'], content: m.content })),
      { role: 'user', content: message },
    ];

    sendSSE(res, 'status', { message: 'Generating itinerary...' });

    await generateStream(
      messages,
      env.OLLAMA_DEFAULT_MODEL,
      (token) => sendSSE(res, 'token', { token }),
      async (fullText) => {
        try {
          const jsonMatch = fullText.match(/\{[\s\S]*\}/);
          const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { reply: fullText };

          sendSSE(res, 'complete', {
            data: parsed,
            coords: ragResult.coords,
          });

          await Message.insertMany([
            { tripId, role: 'user', content: message },
            {
              tripId,
              role: 'assistant',
              content: fullText,
              metadata: { model: env.OLLAMA_DEFAULT_MODEL },
            },
          ]);
        } catch {
          sendSSE(res, 'complete', { data: { reply: fullText }, coords: ragResult.coords });
        }
        res.end();
      },
      (err) => {
        sendSSE(res, 'error', { message: err.message });
        res.end();
      }
    );
  } catch (err) {
    sendSSE(res, 'error', {
      message: err instanceof Error ? err.message : 'Unexpected error',
    });
    res.end();
  }
}
