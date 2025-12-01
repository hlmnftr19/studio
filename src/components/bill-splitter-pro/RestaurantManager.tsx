"use client";

import React, { useState } from 'react';
import type { Restaurant } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '../ui/scroll-area';
import { X, PlusCircle } from 'lucide-react';

type RestaurantManagerProps = {
  restaurants: Restaurant[];
  activeRestaurantId: string | null;
  onAddRestaurant: (name: string) => void;
  onSelectRestaurant: (id: string) => void;
  onDeleteRestaurant: (id: string) => void;
  onOpenChange: (open: boolean) => void;
};

export function RestaurantManager({ 
  restaurants, 
  activeRestaurantId,
  onAddRestaurant,
  onSelectRestaurant,
  onDeleteRestaurant,
  onOpenChange 
}: RestaurantManagerProps) {
  const [newRestaurantName, setNewRestaurantName] = useState('');

  const handleAddRestaurant = () => {
    if (newRestaurantName.trim()) {
      onAddRestaurant(newRestaurantName.trim());
      setNewRestaurantName('');
    }
  };

  const handleSelectAndClose = (id: string) => {
    onSelectRestaurant(id);
    onOpenChange(false);
  }

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kelola Restoran</DialogTitle>
          <DialogDescription>
            Pilih, tambah, atau hapus restoran. Menu terkait dengan setiap restoran.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div>
                <Label htmlFor="new-restaurant">Tambah Restoran Baru</Label>
                <div className="flex gap-2 mt-2">
                    <Input
                        id="new-restaurant"
                        placeholder="Nama restoran baru"
                        value={newRestaurantName}
                        onChange={(e) => setNewRestaurantName(e.target.value)}
                    />
                    <Button onClick={handleAddRestaurant} size="icon" aria-label="Tambah Restoran">
                        <PlusCircle className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          
            <div className="space-y-2">
                <Label>Pilih Restoran</Label>
                <ScrollArea className="h-48 pr-4">
                    <div className="space-y-2">
                    {restaurants.map(restaurant => (
                        <div key={restaurant.id} className="flex items-center justify-between p-2 rounded-md hover:bg-secondary/50">
                            <Button 
                                variant="link" 
                                className={`flex-grow justify-start p-0 h-auto font-medium ${restaurant.id === activeRestaurantId ? 'text-primary' : ''}`}
                                onClick={() => handleSelectAndClose(restaurant.id)}
                            >
                                {restaurant.name}
                            </Button>
                            {restaurants.length > 1 && (
                                <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => onDeleteRestaurant(restaurant.id)}
                                aria-label={`Hapus ${restaurant.name}`}
                                >
                                <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
