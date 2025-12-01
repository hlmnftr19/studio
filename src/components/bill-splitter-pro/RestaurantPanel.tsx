"use client";

import React, { useState, useMemo } from 'react';
import type { Restaurant, MenuItem, Person } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { X, PlusCircle, Check, Search, Pencil, ChefHat } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Separator } from '../ui/separator';
import { AssignItemDialog } from './AssignItemDialog';
import { formatCurrency, cn } from '@/lib/utils';


type RestaurantPanelProps = {
  restaurants: Restaurant[];
  activeRestaurantId: string | null;
  onAddRestaurant: (name: string) => void;
  onSelectRestaurant: (id: string) => void;
  onDeleteRestaurant: (id: string) => void;
  menu: MenuItem[];
  people: Person[];
  onAddMenuItem: (name: string, price: number) => void;
  onUpdateMenuItem: (id: string, name: string, price: number) => void;
  onAssignItem: (menuItemId: string, personIds: string[]) => void;
  disabled?: boolean;
};

export function RestaurantPanel({ 
  restaurants, 
  activeRestaurantId,
  onAddRestaurant,
  onSelectRestaurant,
  onDeleteRestaurant,
  menu,
  people,
  onAddMenuItem,
  onUpdateMenuItem,
  onAssignItem,
  disabled = false
}: RestaurantPanelProps) {
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string|null>(null);

  // Menu states
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [assigningItem, setAssigningItem] = useState<MenuItem | null>(null);

  const activeRestaurant = restaurants.find(r => r.id === activeRestaurantId);

  const filteredMenu = useMemo(() => {
    return menu.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [menu, searchTerm]);

  const handleAddRestaurant = () => {
    if (newRestaurantName.trim()) {
      onAddRestaurant(newRestaurantName.trim());
      setNewRestaurantName('');
      setIsAdding(false);
    }
  };
  
  const confirmDelete = () => {
      if(deletingId) {
          onDeleteRestaurant(deletingId);
          setDeletingId(null);
      }
  }

  const handleAddOrUpdateMenuItem = (e: React.FormEvent) => {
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

  const startEditingMenuItem = (item: MenuItem) => {
    setEditingItem(item);
    setNewItemName(item.name);
    setNewItemPrice(item.price.toString());
  };

  const cancelEditingMenuItem = () => {
    setEditingItem(null);
    setNewItemName('');
    setNewItemPrice('');
  };

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>2. Restoran & Menu</CardTitle>
        <CardDescription>Pilih restoran untuk mengelola menunya.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Select value={activeRestaurantId || ''} onValueChange={onSelectRestaurant}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih restoran" />
                </SelectTrigger>
                <SelectContent>
                    {restaurants.map(restaurant => (
                        <SelectItem key={restaurant.id} value={restaurant.id}>
                            {restaurant.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {activeRestaurant && restaurants.length > 1 && (
                <Button variant="destructive-outline" size="sm" className="w-full" onClick={() => setDeletingId(activeRestaurant.id)}>
                    Hapus "{activeRestaurant.name}"
                </Button>
            )}
          </div>
          
          {isAdding ? (
            <div className="space-y-2">
                <Input
                    placeholder="Nama restoran baru"
                    value={newRestaurantName}
                    onChange={(e) => setNewRestaurantName(e.target.value)}
                    autoFocus
                />
                <div className="flex gap-2">
                    <Button onClick={handleAddRestaurant} className="w-full">
                        <Check className="mr-2 h-4 w-4"/> Simpan
                    </Button>
                    <Button variant="ghost" onClick={() => setIsAdding(false)} className="w-full">
                       <X className="mr-2 h-4 w-4"/> Batal
                    </Button>
                </div>
            </div>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => setIsAdding(true)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Restoran Baru
            </Button>
          )}
        </div>
        
        <Separator className="my-4" />

        <div className={cn(disabled && "pointer-events-none opacity-50")}>
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Item Menu</h3>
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
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100" onClick={() => startEditingMenuItem(item)}><Pencil className="h-4 w-4"/></Button>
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
            <form onSubmit={handleAddOrUpdateMenuItem} className="space-y-2">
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
                  <Button variant="ghost" onClick={cancelEditingMenuItem} className="w-full">
                    <X className="mr-2 h-4 w-4" /> Batal
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>

      </CardContent>
    </Card>

    {deletingId && (
        <AlertDialog open onOpenChange={() => setDeletingId(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus restoran dan semua item menunya secara permanen.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={confirmDelete}>Lanjutkan</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )}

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
