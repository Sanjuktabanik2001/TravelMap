import { generateText } from './ollama.service.js';
import { env } from '../../config/env.js';

export interface ParsedIntent {
  destination: string;
  duration: number | null;
  startDate: string | null;
  budget: number | null;
  groupType: 'solo' | 'couple' | 'family' | 'friends' | null;
  groupSize: number | null;
  preferences: {
    vegetarian: boolean;
    adventureLevel: 'low' | 'medium' | 'high';
    focusAreas: string[];
    accessibility: boolean;
  };
}

const SYSTEM_PROMPT = `You are a travel intent extractor. Extract structured travel information from the user's message.
Return ONLY valid JSON matching this exact schema with no explanation or markdown:
{
  "destination": "city name or region",
  "duration": null or number of days,
  "startDate": null or "YYYY-MM-DD",
  "budget": null or total budget in INR as integer,
  "groupType": null or one of "solo"|"couple"|"family"|"friends",
  "groupSize": null or integer,
  "preferences": {
    "vegetarian": boolean,
    "adventureLevel": "low"|"medium"|"high",
    "focusAreas": array of strings like ["heritage","food","nature","adventure","shopping","nightlife"],
    "accessibility": boolean
  }
}`;

const FALLBACK_INTENT: ParsedIntent = {
  destination: 'India',
  duration: null,
  startDate: null,
  budget: null,
  groupType: null,
  groupSize: null,
  preferences: {
    vegetarian: false,
    adventureLevel: 'medium',
    focusAreas: [],
    accessibility: false,
  },
};

export async function parseIntent(
  userMessage: string,
  tripContext?: { destination?: string; budget?: number; groupType?: string }
): Promise<ParsedIntent> {
  const contextHint = tripContext
    ? `\nExisting trip context: destination=${tripContext.destination ?? 'unknown'}, budget=₹${tripContext.budget ?? 'unknown'}, group=${tripContext.groupType ?? 'unknown'}`
    : '';

  const prompt = `${SYSTEM_PROMPT}\n\nUser message: "${userMessage}"${contextHint}`;

  try {
    const raw = await generateText(prompt, env.OLLAMA_INTENT_MODEL, 'intent');
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return FALLBACK_INTENT;
    return { ...FALLBACK_INTENT, ...JSON.parse(jsonMatch[0]) } as ParsedIntent;
  } catch {
    return FALLBACK_INTENT;
  }
}
