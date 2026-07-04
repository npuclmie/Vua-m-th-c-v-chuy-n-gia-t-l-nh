export interface FoodItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  compartment: string;
  storage_location?: string;
  expiryDate: string;
  isPediatricCritical?: boolean;
  isCustom?: boolean;
}

export interface HistoryItem {
  id: string;
  recipeName: string;
  cookedAt: string; // ISO date string
  calories?: number;
  ingredientsUsed: string[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  checked: boolean;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "fridgy" | "ai";
  text: string;
  timestamp?: string;
}

export interface Roommate {
  id: string;
  name: string;
  avatar: string;
  role: string;
  isAdmin: boolean;
}

export interface Account {
  email: string;
  password?: string;
  name: string;
  role: string;
  avatar: string;
  isAdmin: boolean;
}
