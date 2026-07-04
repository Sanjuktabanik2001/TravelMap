export type MessageRole = 'user' | 'assistant' | 'system';

export interface MessageMetadata {
  tokensUsed?: number;
  model?: string;
  ragContextSnapshot?: string;
}

export interface Message {
  _id: string;
  tripId: string;
  role: MessageRole;
  content: string;
  metadata?: MessageMetadata;
  timestamp: string;
}

export interface ChatRequest {
  tripId: string;
  message: string;
}

export interface AIChatResponse {
  reply: string;
  itinerary?: import('./itinerary.types.js').ItineraryDay[] | null;
  places?: import('./place.types.js').Place[] | null;
  tips?: string[];
  estimatedCosts?: {
    hotel: number;
    food: number;
    transport: number;
    activities: number;
  };
}
