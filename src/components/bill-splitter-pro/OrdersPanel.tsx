"use client";

import React, { useMemo } from 'react';
import type { OrderItem, Person, MenuItem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatCurrency, cn } from '@/lib/utils';
import { X, User, ShoppingBasket, PlusCircle, ChefHat, Minus, Plus, Users } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from '../ui/badge';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"


type OrdersPanelProps = {
  people: Person[];
  menu: MenuItem[];
  orders: OrderItem[];
  onRemoveOrder: (orderId: string) => void;
  onAssignItem: (menuItemId: string, personId: string) => void;
  onUpdateOrder: (orderId: string, updates: Partial<OrderItem>) => void;
  onRemovePerson: (id: string) => void;
};

export function OrdersPanel({ 
  people, 
  menu, 
  orders, 
  onRemoveOrder, 
  onAssignItem, 
  onUpdateOrder,
  onRemovePerson
}: OrdersPanelProps) {
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const personOrdersSummary = useMemo(() => {
    const summary: Record<string, { totalItems: number; subtotal: number }> = {};
    people.forEach(p => {
      summary[p.id] = { totalItems: 0, subtotal: 0 };
    });

    orders.forEach(order => {
      const menuItem = menu.find(m => m.id === order.menuItemId);
      if (menuItem) {
        if (order.type === 'quantity') {
          const personId = order.personIds[0];
          if (summary[personId]) {
            summary[personId].totalItems += order.quantity;
            summary[personId].subtotal += menuItem.price * order.quantity;
          }
        } else { // split
          order.personIds.forEach(personId => {
            if (summary[personId]) {
              summary[personId].totalItems += 1;
              summary[personId].subtotal += menuItem.price / order.personIds.length;
            }
          });
        }
      }
    });
    return summary;
  }, [people, orders, menu]);

  const handleQuantityChange = (order: OrderItem, change: number) => {
    const newQuantity = order.quantity + change;
    if (newQuantity <= 0) {
      onRemoveOrder(order.id);
    } else {
      onUpdateOrder(order.id, { quantity: newQuantity });
    }
  };

  if (!menu.length) {
    return (
      <Card className="flex items-center justify-center h-full min-h-64">
        <div className="text-center text-muted-foreground p-8">
          <ChefHat className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-foreground">Belum Ada Menu</h3>
          <p className="mt-1">Pilih restoran dan tambahkan item menu di sidebar untuk memulai.</p>
        </div>
      </Card>
    );
  }

  return (
    <Accordion type="multiple" className="w-full space-y-4" defaultValue={people.map(p => p.id)}>
      {people.map(person => {
        const summary = personOrdersSummary[person.id];
        const personSpecificOrders = orders.filter(o => o.personIds.includes(person.id));

        return (
          <AccordionItem value={person.id} key={person.id} className="border rounded-lg bg-card">
            <AccordionTrigger className="flex w-full items-center p-4 hover:no-underline">
                <div className="flex items-center gap-4 flex-grow">
                    <Avatar>
                        <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow text-left">
                        <p className="font-semibold text-card-foreground text-base md:text-lg">{person.name}</p>
                        {summary.totalItems > 0 && (
                            <p className="text-sm text-muted-foreground">
                                {summary.totalItems} item &middot; {formatCurrency(summary.subtotal)}
                            </p>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 pl-4 ml-auto">
                    {summary.totalItems > 0 && (
                        <Badge variant="secondary">{summary.totalItems}</Badge>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full z-10 relative"
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent accordion from toggling
                            onRemovePerson(person.id);
                        }}
                        aria-label={`Hapus ${person.name}`}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </AccordionTrigger>
            <AccordionContent className="p-4 pt-0">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-sm">{personSpecificOrders.length > 0 ? "Tambahkan item lain:" : "Pilih item menu:"}</h4>
                  <div className="flex flex-wrap gap-2">
                    {menu.map(item => (
                      <Button 
                        key={item.id} 
                        variant="outline"
                        size="sm"
                        className="h-auto rounded-full px-3 py-1.5 text-sm"
                        onClick={() => onAssignItem(item.id, person.id)}
                      >
                        <PlusCircle className="h-4 w-4 mr-1.5"/>
                        {item.name}
                      </Button>
                    ))}
                  </div>
                </div>

                {personSpecificOrders.length > 0 && (
                  <div>
                    <h4 className="font-semibold my-3 text-sm">Pesanan:</h4>
                    <div className="space-y-2">
                      {personSpecificOrders.map(order => {
                        const menuItem = menu.find(m => m.id === order.menuItemId);
                        if (!menuItem) return null;

                        if (order.type === 'quantity') {
                          return (
                            <div key={order.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-md bg-secondary/50 gap-3">
                              <div className="flex-grow">
                                <p className="font-medium text-secondary-foreground">{menuItem.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {formatCurrency(menuItem.price * order.quantity)}
                                  <span className="text-xs"> ({formatCurrency(menuItem.price)} each)</span>
                                </p>
                              </div>
                              <div className="flex items-center gap-2 self-end sm:self-center">
                                <ToggleGroup type="single" value={order.type} onValueChange={(type) => onUpdateOrder(order.id, { type: type as any, personIds: [person.id] })} size="sm">
                                  <ToggleGroupItem value="quantity" aria-label="Quantity"><User className="h-4 w-4"/></ToggleGroupItem>
                                  <ToggleGroupItem value="split" aria-label="Split"><Users className="h-4 w-4"/></ToggleGroupItem>
                                </ToggleGroup>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(order, -1)}><Minus className="h-4 w-4"/></Button>
                                <span className="font-bold w-5 text-center text-base">{order.quantity}</span>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(order, 1)}><Plus className="h-4 w-4"/></Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => onRemoveOrder(order.id)} aria-label={`Hapus ${menuItem.name}`}>
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )
                        }

                        // Order type is 'split'
                        return (
                          <div key={order.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-md bg-secondary/50 gap-3">
                            <div className="flex-grow">
                              <p className="font-medium text-secondary-foreground">{menuItem.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatCurrency(menuItem.price / order.personIds.length)}
                                {order.personIds.length > 1 && ` (dibagi ${order.personIds.length})`}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-center">
                                <ToggleGroup type="single" value={order.type} onValueChange={(type) => onUpdateOrder(order.id, { type: type as any, quantity: 1, personIds: [person.id] })} size="sm">
                                  <ToggleGroupItem value="quantity" aria-label="Quantity"><User className="h-4 w-4"/></ToggleGroupItem>
                                  <ToggleGroupItem value="split" aria-label="Split"><Users className="h-4 w-4"/></ToggleGroupItem>
                                </ToggleGroup>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => onRemoveOrder(order.id)} aria-label={`Hapus ${menuItem.name}`}>
                                  <X className="h-4 w-4" />
                                </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
                
              </div>
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  );
}
