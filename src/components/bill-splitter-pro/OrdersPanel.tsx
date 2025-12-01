"use client";

import React, { useMemo } from 'react';
import type { OrderItem, Person, MenuItem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatCurrency } from '@/lib/utils';
import { X, Users, User, ClipboardList } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

type OrdersPanelProps = {
  people: Person[];
  menu: MenuItem[];
  orders: OrderItem[];
  onRemoveOrder: (orderId: string) => void;
};

export function OrdersPanel({ people, menu, orders, onRemoveOrder }: OrdersPanelProps) {
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const personOrders = useMemo(() => {
    const grouped: Record<string, { person: Person, items: { order: OrderItem, menuItem: MenuItem }[] }> = {};
    people.forEach(p => {
      grouped[p.id] = { person: p, items: [] };
    });

    orders.forEach(order => {
      const menuItem = menu.find(m => m.id === order.menuItemId);
      if (menuItem) {
        order.personIds.forEach(personId => {
          if (grouped[personId]) {
            grouped[personId].items.push({ order, menuItem });
          }
        });
      }
    });

    return Object.values(grouped).filter(g => g.items.length > 0).sort((a,b) => a.person.name.localeCompare(b.person.name));
  }, [people, menu, orders]);

  if (orders.length === 0) {
    return (
      <Card className="flex items-center justify-center h-full min-h-96">
        <div className="text-center text-muted-foreground p-8">
          <ClipboardList className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-foreground">Belum ada item yang ditetapkan.</h3>
          <p className="mt-1">Gunakan panel di sebelah kiri untuk menambahkan orang dan item menu, lalu tetapkan item untuk melihat pesanan di sini.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Pembagian Pesanan</h2>
        <ScrollArea className="h-[calc(100vh-220px)]">
            <div className="space-y-4 pr-4">
            {personOrders.map(({ person, items }) => (
                <Card key={person.id}>
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <Avatar>
                        <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                        <CardTitle>{person.name}</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {items.map(({order, menuItem}) => (
                            <div key={order.id + person.id} className="flex items-center justify-between p-2 rounded-md bg-secondary/50">
                                <div>
                                    <p className="font-medium text-secondary-foreground">{menuItem.name}</p>
                                    <div className="flex items-center text-sm text-muted-foreground">
                                        {order.personIds.length > 1 ? (
                                            <>
                                                <Users className="h-3 w-3 mr-1.5" />
                                                <span>Dibagi dengan {order.personIds.length - 1} orang lain</span>
                                            </>
                                        ) : (
                                            <>
                                                <User className="h-3 w-3 mr-1.5" />
                                                <span>Dipesan sendiri</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-secondary-foreground">
                                        {formatCurrency(menuItem.price / order.personIds.length)}
                                    </span>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => onRemoveOrder(order.id)} aria-label={`Hapus pesanan ${menuItem.name}`}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
                </Card>
            ))}
            </div>
      </ScrollArea>
    </div>
  );
}
