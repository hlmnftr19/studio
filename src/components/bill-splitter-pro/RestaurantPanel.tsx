"use client";

import React, { useState } from 'react';
import type { Restaurant } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { X, PlusCircle, Check } from 'lucide-react';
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

type RestaurantPanelProps = {
  restaurants: Restaurant[];
  activeRestaurantId: string | null;
  onAddRestaurant: (name: string) => void;
  onSelectRestaurant: (id: string) => void;
  onDeleteRestaurant: (id: string) => void;
};

export function RestaurantPanel({ 
  restaurants, 
  activeRestaurantId,
  onAddRestaurant,
  onSelectRestaurant,
  onDeleteRestaurant 
}: RestaurantPanelProps) {
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string|null>(null);
  
  const activeRestaurant = restaurants.find(r => r.id === activeRestaurantId);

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

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>2. Restoran</CardTitle>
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
    </>
  );
}
