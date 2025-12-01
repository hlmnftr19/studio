export interface Person {
  id: string;
  name: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
}

// Represents one instance of an item being ordered, shared by multiple people.
export interface OrderItem {
  id: string; // unique ID for this specific order instance
  menuItemId: string;
  personIds: string[];
}

export interface Costs {
  tax: number;
  discount: number;
  service: number;
  other: number;
}

export interface BillState {
  people: Person[];
  menu: MenuItem[];
  orders: OrderItem[];
  costs: Costs;
}

export type CalculatedEntry = {
  personId: string;
  personName: string;
  subtotal: number;
  sharedCosts: number;
  total: number;
  rounded: number;
};
