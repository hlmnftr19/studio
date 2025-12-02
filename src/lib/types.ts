export interface Person {
  id: string;
  name: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
}

// Represents one instance of an item being ordered for a single person.
export interface OrderItem {
  id: string; // unique ID for this specific order instance
  menuItemId: string;
  personId: string;
  quantity: number;
}

export interface Costs {
  tax: number; // percentage
  discount: number; // nominal value
  service: number; // nominal value
  other: number;
  taxCalculation: 'before_service' | 'after_service';
}

export interface Restaurant {
  id: string;
  name: string;
  menu: MenuItem[];
}

export interface BillState {
  id: string;
  people: Person[];
  restaurants: Restaurant[];
  activeRestaurantId: string | null;
  orders: OrderItem[];
  costs: Costs;
  date: string;
}

export type CalculatedEntry = {
  personId: string;
  personName: string;
  items: { name: string; quantity: number; splitCount: number }[];
  subtotal: number;
  discountShare: number;
  serviceShare: number;
  taxShare: number;
  otherShare: number;
  total: number;
  rounded: number;
};
