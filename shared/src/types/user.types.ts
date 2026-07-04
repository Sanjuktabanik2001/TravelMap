export type BudgetRange = 'budget' | 'comfort' | 'luxury';
export type TravelStyle = 'cultural' | 'adventure' | 'relaxation' | 'mixed';

export interface UserPreferences {
  vegetarian: boolean;
  budgetRange: BudgetRange;
  travelStyle: TravelStyle;
  accessibility: boolean;
  preferredLanguage: string;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  preferences: UserPreferences;
  aiMemory: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
}
