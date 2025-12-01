import type { Restaurant } from './types';

export const initialRestaurants: Restaurant[] = [
  {
    id: 'resto-1',
    name: 'Restoran Burger & Pizza',
    menu: [
      { id: '1', name: 'Burger Klasik', price: 12500 },
      { id: '2', name: 'Pizza Margherita', price: 15000 },
      { id: '3', name: 'Salad Caesar', price: 10000 },
      { id: '4', name: 'Kentang Goreng', price: 5500 },
      { id: '5', name: 'Cola', price: 2500 },
      { id: '6', name: 'Es Teh', price: 3000 },
      { id: '7', name: 'Kue Cokelat Lava', price: 8000 },
      { id: '8', name: 'Spaghetti Carbonara', price: 16500 },
      { id: '9', name: 'Veggie Wrap', price: 11000 },
      { id: '10', name: 'Bawang Bombay Goreng', price: 6000 },
    ],
  },
];
