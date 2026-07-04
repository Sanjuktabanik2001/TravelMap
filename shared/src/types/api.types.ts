export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface SSEEvent<T = unknown> {
  event: 'status' | 'token' | 'complete' | 'error';
  data: T;
}

export interface ExpenseCategory {
  id: string;
  tripId: string;
  category: 'hotel' | 'food' | 'transport' | 'activities' | 'shopping' | 'buffer' | 'other';
  amount: number;
  description: string;
  date: string;
  source: 'amadeus' | 'user_input' | 'ai_estimate';
}
