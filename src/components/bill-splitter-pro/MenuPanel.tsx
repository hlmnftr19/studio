"use client";

import React, { useState, useMemo } from 'react';
import type { MenuItem, Person } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AssignItemDialog } from './AssignItemDialog';
import { formatCurrency } from '@/lib/utils';
import { ChefHat, PlusCircle, Search } from 'lucide-react';

type MenuPanelProps = {
  menu: MenuItem[];
  people: Person[];
  onAddMenuItem: (name: string, price: number) => void;
  onAssignItem: (menuItemId: string, personIds: string[]) => void;
};

export function MenuPanel({ menu, people, onAddMenuItem, onAssignItem }: MenuPanelProps) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [assigningItem, setAssigningItem] = useState<MenuItem | null>(null);

  const filteredMenu = useMemo(() => {
    return menu.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [menu, searchTerm]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(newItemPrice);
    onAddMenuItem(newItemName, price);
    setNewItemName('');
    setNewItemPrice('');
    setIsAdding(false);
  };
  
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>2. Menu Items</CardTitle>
          <CardDescription>Add items from the menu and assign them to people.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <ScrollArea className="h-72 w-full pr-4">
            <div className="space-y-2">
              {filteredMenu.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 rounded-md transition-colors hover:bg-secondary/50">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setAssigningItem(item)}>Assign</Button>
                </div>
              ))}
              {filteredMenu.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <ChefHat className="mx-auto h-8 w-8 mb-2"/>
                    <p>No menu items match your search.</p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="mt-4 pt-4 border-t">
            {isAdding ? (
              <form onSubmit={handleAdd} className="space-y-2">
                <Input
                  placeholder="Item Name"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Price"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  step="0.01"
                />
                <div className="flex gap-2">
                  <Button type="submit" className="w-full">Add Item</Button>
                  <Button variant="ghost" onClick={() => setIsAdding(false)} className="w-full">Cancel</Button>
                </div>
              </form>
            ) : (
              <Button variant="outline" onClick={() => setIsAdding(true)} className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Custom Item
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      
      {assigningItem && (
        <AssignItemDialog
          item={assigningItem}
          people={people}
          onAssign={(personIds) => {
            onAssignItem(assigningItem.id, personIds);
            setAssigningItem(null);
          }}
          onOpenChange={() => setAssigningItem(null)}
        />
      )}
    </>
  );
}
