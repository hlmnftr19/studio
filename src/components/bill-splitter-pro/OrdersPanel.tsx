"use client";

import React, { useMemo, useState } from 'react';
import type { OrderItem, Person, MenuItem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatCurrency } from '@/lib/utils';
import { X, Users, User, ClipboardList, ShoppingBasket, Check, UserPlus } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';

type OrdersPanelProps = {
  people: Person[];
  menu: MenuItem[];
  orders: OrderItem[];
  onRemoveOrder: (orderId: string) => void;
  selectedMenuItem: MenuItem | null;
  onAssignItem: (menuItemId: string, personIds: string[]) => void;
  onCancelAssign: () => void;
};

export function OrdersPanel({ 
  people, 
  menu, 
  orders, 
  onRemoveOrder, 
  selectedMenuItem, 
  onAssignItem, 
  onCancelAssign 
}: OrdersPanelProps) {
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  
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

  const handleCheckboxChange = (personId: string, checked: boolean) => {
    setSelectedPeople(prev =>
      checked ? [...prev, personId] : prev.filter(id => id !== personId)
    );
  };
  
  const handleSelectAll = () => {
    if (selectedPeople.length === people.length) {
      setSelectedPeople([]);
    } else {
      setSelectedPeople(people.map(p => p.id));
    }
  }

  const handleSubmitAssignment = () => {
    if (selectedMenuItem) {
      onAssignItem(selectedMenuItem.id, selectedPeople);
      setSelectedPeople([]);
    }
  }
  
  const handleCancelAssignment = () => {
    onCancelAssign();
    setSelectedPeople([]);
  }

  if (selectedMenuItem) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Tetapkan "{selectedMenuItem.name}"</CardTitle>
              <CardDescription>Pilih siapa yang berbagi item ini. Biaya ({formatCurrency(selectedMenuItem.price)}) akan dibagi.</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={handleCancelAssignment} aria-label="Batal penetapan">
              <X className="h-5 w-5"/>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
           <div className="flex items-center justify-between mb-4">
            <Label className="font-semibold">Pilih Orang</Label>
            <Button variant="link" className="p-0 h-auto" onClick={handleSelectAll}>
              {selectedPeople.length === people.length ? 'Batalkan Pilihan Semua' : 'Pilih Semua'}
            </Button>
          </div>
          <ScrollArea className="h-48 pr-4">
            <div className="space-y-3">
              {people.map(person => (
                <div key={person.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={`assign-person-${person.id}`}
                    checked={selectedPeople.includes(person.id)}
                    onCheckedChange={(checked) => handleCheckboxChange(person.id, !!checked)}
                  />
                  <Label htmlFor={`assign-person-${person.id}`} className="flex-grow font-normal cursor-pointer">
                    {person.name}
                  </Label>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSubmitAssignment} className="w-full" disabled={selectedPeople.length === 0}>
            <UserPlus className="mr-2"/> Tetapkan ke {selectedPeople.length} Orang
          </Button>
        </CardFooter>
      </Card>
    )
  }

  if (orders.length === 0) {
    return (
      <Card className="flex items-center justify-center h-full min-h-96">
        <div className="text-center text-muted-foreground p-8">
          <ShoppingBasket className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-foreground">Belum Ada Pesanan</h3>
          <p className="mt-1">Pilih item dari menu di sidebar untuk mulai menetapkannya kepada orang-orang.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Pembagian Pesanan</h2>
        <ScrollArea className="h-[calc(100vh-280px)]">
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
