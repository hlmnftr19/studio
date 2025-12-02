"use client";

import React from 'react';
import type { BillState, Restaurant } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Utensils, Calendar, Users, Trash, Upload, History as HistoryIcon } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


type HistoryDrawerProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  history: BillState[];
  onLoadBill: (bill: BillState) => void;
  onDeleteBill: (billId: string) => void;
  restaurants: Restaurant[];
};

export function HistoryDrawer({ isOpen, onOpenChange, history, onLoadBill, onDeleteBill, restaurants }: HistoryDrawerProps) {
  
  const getRestaurantName = (restaurantId: string | null) => {
    if (!restaurantId) return 'Tidak Diketahui';
    const restaurant = restaurants.find(r => r.id === restaurantId);
    return restaurant?.name || 'Tidak Diketahui';
  };

  const calculateGrandTotal = (bill: BillState): number => {
    // This is a simplified calculation. For full accuracy, it should reuse the main logic.
    const activeRestaurant = restaurants.find(r => r.id === bill.activeRestaurantId);
    const menu = activeRestaurant ? activeRestaurant.menu : [];

    const totalSubtotal = bill.orders.reduce((sum, order) => {
      const menuItem = menu.find(m => m.id === order.menuItemId);
      if (!menuItem) return sum;
      if (order.type === 'quantity') {
        return sum + (menuItem.price * order.quantity);
      }
      // split
      return sum + menuItem.price; // The price is split across users later, but total is full price
    }, 0);

    const { tax, discount, service, other, taxCalculation } = bill.costs;

    const subtotalAfterDiscount = totalSubtotal - discount;
    
    let taxBase = subtotalAfterDiscount;
    if (taxCalculation === 'after_service') {
        taxBase += service;
    }

    const taxAmount = taxBase * (tax / 100);
    const grandTotal = subtotalAfterDiscount + service + taxAmount + other;

    const personSubtotals: Record<string, number> = {};
    bill.people.forEach(p => {
        personSubtotals[p.id] = 0;
    });

    bill.orders.forEach(order => {
        const menuItem = menu.find(m => m.id === order.menuItemId);
        if (!menuItem) return;

        if (order.type === 'split') {
            if (order.personIds.length > 0) {
                const sharePrice = menuItem.price / order.personIds.length;
                order.personIds.forEach(personId => {
                    if (personSubtotals[personId] !== undefined) {
                        personSubtotals[personId] += sharePrice;
                    }
                });
            }
        } else if (order.type === 'quantity') {
            const personId = order.personIds[0];
            if (personSubtotals[personId] !== undefined) {
                personSubtotals[personId] += menuItem.price * order.quantity;
            }
        }
    });

    const totalFromPersons = Object.values(personSubtotals).reduce((sum, val) => sum + val, 0);

    if (totalFromPersons === 0) return 0;
    
    let grandTotalRoundedFromPersons = 0;
    bill.people.forEach(p => {
        const subtotal = personSubtotals[p.id] || 0;
        const proportionalShare = totalSubtotal > 0 ? subtotal / totalSubtotal : 0;
      
        const discountShare = discount * proportionalShare;
        const serviceShare = service * proportionalShare;
        const otherShare = other * proportionalShare;
      
        let personTaxBase = (subtotal - discountShare);
        if (taxCalculation === 'after_service') {
          personTaxBase += serviceShare;
        }
        const taxShare = personTaxBase * (tax / 100);

        const total = subtotal - discountShare + serviceShare + taxShare + otherShare;
        grandTotalRoundedFromPersons += Math.ceil(total);
    });

    return grandTotalRoundedFromPersons;
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-[540px] flex flex-col">
        <SheetHeader>
          <SheetTitle>Riwayat Tagihan</SheetTitle>
          <SheetDescription>
            Lihat, muat ulang, atau hapus tagihan yang telah Anda selesaikan sebelumnya.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full pr-4">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <HistoryIcon className="w-16 h-16 mb-4 text-gray-400" />
                <p className="text-lg font-semibold">Tidak Ada Riwayat</p>
                <p>Selesaikan tagihan untuk melihatnya di sini.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((bill) => (
                  <Card key={bill.id} className="overflow-hidden">
                    <CardHeader className="p-4">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Utensils className="h-5 w-5 text-muted-foreground" /> 
                        {getRestaurantName(bill.activeRestaurantId)}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 text-sm pt-1">
                        <Calendar className="h-4 w-4" /> 
                        {format(new Date(bill.date), 'EEEE, d MMMM yyyy', { locale: id })}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{bill.people.length} Orang</span>
                        </div>
                        <span className="font-bold text-base text-foreground">
                          {formatCurrency(calculateGrandTotal(bill))}
                        </span>
                      </div>
                    </CardContent>
                    <CardFooter className="bg-secondary/50 p-2 flex justify-end gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive-outline" size="sm">
                            <Trash className="mr-2 h-4 w-4" /> Hapus
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Hapus Riwayat?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus entri riwayat tagihan ini secara permanen.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDeleteBill(bill.id)}>Hapus</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Button size="sm" onClick={() => onLoadBill(bill)}>
                        <Upload className="mr-2 h-4 w-4" /> Muat
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
