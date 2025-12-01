"use client";

import React, { useState, useMemo } from 'react';
import type { MenuItem, Person } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AssignItemDialog } from './AssignItemDialog';
import { formatCurrency } from '@/lib/utils';
import { ChefHat, PlusCircle, Search, Pencil, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type MenuPanelProps = {
  menu: MenuItem[];
  people: Person[];
  onAddMenuItem: (name: string, price: number) => void;
  onUpdateMenuItem: (id: string, name: string, price: number) => void;
  onAssignItem: (menuItemId: string, personIds: string[]) => void;
  disabled?: boolean;
};

export function MenuPanel({ menu, people, onAddMenuItem, onUpdateMenuItem, onAssignItem, disabled = false }: MenuPanelProps) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [assigningItem, setAssigningItem] = useState<MenuItem | null>(null);

  const filteredMenu = useMemo(() => {
    return menu.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [menu, searchTerm]);

  const handleAddOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(newItemPrice);
    if (editingItem) {
      onUpdateMenuItem(editingItem.id, newItemName, price);
      setEditingItem(null);
    } else {
      onAddMenuItem(newItemName, price);
    }
    setNewItemName('');
    setNewItemPrice('');
  };

  const startEditing = (item: MenuItem) => {
    setEditingItem(item);
    setNewItemName(item.name);
    setNewItemPrice(item.price.toString());
  };

  const cancelEditing = () => {
    setEditingItem(null);
    setNewItemName('');
    setNewItemPrice('');
  };
  
  return (
    <>
      <Card className={cn(disabled && "bg-muted/50")}>
        <CardHeader>
          <CardTitle>3. Item Menu</CardTitle>
          <CardDescription>Tambahkan item dari menu dan tetapkan ke orang.</CardDescription>
        </CardHeader>
        <CardContent className={cn(disabled && "pointer-events-none opacity-50")}>
          <div className="relative mb-4">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari item menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <ScrollArea className="h-64 w-full pr-4">
            <div className="space-y-2">
              {filteredMenu.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 rounded-md transition-colors hover:bg-secondary/50 group">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex items-center">
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100" onClick={() => startEditing(item)}><Pencil className="h-4 w-4"/></Button>
                    <Button variant="outline" size="sm" onClick={() => setAssigningItem(item)}>Tetapkan</Button>
                  </div>
                </div>
              ))}
              {menu.length > 0 && filteredMenu.length === 0 && (
                 <div className="text-center py-8 text-muted-foreground">
                    <Search className="mx-auto h-8 w-8 mb-2"/>
                    <p>Tidak ada item menu yang cocok.</p>
                </div>
              )}
              {menu.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <ChefHat className="mx-auto h-8 w-8 mb-2"/>
                    <p>Belum ada item menu.</p>
                    <p className="text-xs">Tambahkan item menggunakan formulir di bawah ini.</p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="mt-4 pt-4 border-t">
            <form onSubmit={handleAddOrUpdate} className="space-y-2">
              <Input
                placeholder={editingItem ? "Nama Item Baru" : "Nama Item"}
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
              />
              <Input
                type="number"
                placeholder={editingItem ? "Harga Baru" : "Harga"}
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                step="0.01"
              />
              <div className="flex gap-2">
                <Button type="submit" className="w-full">
                  {editingItem ? 'Perbarui Item' : <><PlusCircle className="mr-2 h-4 w-4" /> Tambah Item</>}
                </Button>
                {editingItem && (
                  <Button variant="ghost" onClick={cancelEditing} className="w-full">
                    <X className="mr-2 h-4 w-4" /> Batal
                  </Button>
                )}
              </div>
            </form>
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
