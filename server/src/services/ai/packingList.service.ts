import { generateText } from './ollama.service.js';
import { env } from '../../config/env.js';
import type { PackingCategory } from '@roamwise/shared';

export async function generatePackingList(params: {
  destination: string;
  days: number;
  weather: string;
  activities: string[];
  groupType: string;
}): Promise<PackingCategory[]> {
  const prompt = `You are a travel packing assistant for Indian travel. Generate a concise packing list JSON.

Trip: ${params.days} days in ${params.destination}
Weather: ${params.weather}
Activities: ${params.activities.join(', ') || 'general sightseeing'}
Group: ${params.groupType}

Return ONLY valid JSON with no markdown:
{
  "categories": [
    { "name": "Documents", "items": ["Aadhaar/PAN card", "Hotel bookings printout"] },
    { "name": "Clothing", "items": ["..."] },
    { "name": "Toiletries", "items": ["..."] },
    { "name": "Electronics", "items": ["..."] },
    { "name": "Health & Safety", "items": ["..."] },
    { "name": "Miscellaneous", "items": ["..."] }
  ]
}`;

  try {
    const raw = await generateText(prompt, env.OLLAMA_INTENT_MODEL, 'packing');
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON in response');
    const parsed = JSON.parse(match[0]) as { categories: PackingCategory[] };
    return parsed.categories;
  } catch {
    return [
      { name: 'Documents', items: ['ID proof', 'Hotel confirmation', 'Train/flight tickets'] },
      { name: 'Clothing', items: ['Comfortable walking shoes', 'Weather-appropriate clothes'] },
      { name: 'Electronics', items: ['Phone charger', 'Power bank', 'Earphones'] },
      { name: 'Health', items: ['Basic medicines', 'Hand sanitizer', 'Sunscreen'] },
    ];
  }
}
