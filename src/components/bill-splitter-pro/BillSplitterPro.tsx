"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { BillState, CalculatedEntry, MenuItem as MenuItemType, OrderItem, Person } from '@/lib/types';
import { initialMenu } from '@/lib/placeholder-data';
import { PeoplePanel } from './PeoplePanel';
import { MenuPanel } from './MenuPanel';
import { OrdersPanel } from './OrdersPanel';
import { SummaryPanel } from './SummaryPanel';
import { useToast } from '@/hooks/use-toast';
import { produce } from 'immer';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent, SidebarTrigger, SidebarHeader } from '@/components/ui/sidebar';
import { Button } from '../ui/button';
import { PanelLeft } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'billSplitterProState';

const initialBillState: BillState = {
  people: [{ id: 'person-1', name: 'Anda' }],
  menu: initialMenu,
  orders: [],
  costs: { tax: 8, discount: 0, service: 15, other: 0 },
};

export default function BillSplitterPro() {
  const [billState, setBillState] = useState<BillState>(initialBillState);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        // Basic validation to avoid corrupt state
        if (parsedState.people && parsedState.menu && parsedState.orders && parsedState.costs) {
          setBillState(parsedState);
        }
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    } finally {
      setIsMounted(true);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(billState));
      } catch (error) {
        console.error("Failed to save state to localStorage", error);
      }
    }
  }, [billState, isMounted]);

  const handleStateChange = useCallback((updater: (draft: BillState) => void) => {
    setBillState(produce(updater));
  }, []);

  const calculatedTotals = useMemo((): { summary: CalculatedEntry[], grandTotal: number } => {
    const personSubtotals: Record<string, number> = {};
    billState.people.forEach(p => personSubtotals[p.id] = 0);

    billState.orders.forEach(order => {
      const menuItem = billState.menu.find(m => m.id === order.menuItemId);
      if (menuItem && order.personIds.length > 0) {
        const sharePrice = menuItem.price / order.personIds.length;
        order.personIds.forEach(personId => {
          if (personSubtotals[personId] !== undefined) {
            personSubtotals[personId] += sharePrice;
          }
        });
      }
    });

    const totalSubtotal = Object.values(personSubtotals).reduce((sum, val) => sum + val, 0);

    if (totalSubtotal === 0) {
      const summary = billState.people.map(p => ({
        personId: p.id,
        personName: p.name,
        subtotal: 0,
        sharedCosts: 0,
        total: 0,
        rounded: 0,
      }));
      return { summary, grandTotal: 0 };
    }

    const taxAmount = totalSubtotal * (billState.costs.tax / 100);
    const discountAmount = totalSubtotal * (billState.costs.discount / 100);
    const totalSharedCosts = taxAmount - discountAmount + billState.costs.service + billState.costs.other;

    const summary = billState.people.map(p => {
      const subtotal = personSubtotals[p.id] || 0;
      const proportionalShare = totalSubtotal > 0 ? subtotal / totalSubtotal : 0;
      const sharedCosts = totalSharedCosts * proportionalShare;
      const total = subtotal + sharedCosts;
      return {
        personId: p.id,
        personName: p.name,
        subtotal,
        sharedCosts,
        total,
        rounded: Math.ceil(total),
      };
    });

    const grandTotal = summary.reduce((sum, entry) => sum + entry.total, 0);

    return { summary, grandTotal };
  }, [billState]);

  const handleAddPerson = (name: string) => {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Nama Tidak Valid", description: "Nama orang tidak boleh kosong." });
      return;
    }
    if (billState.people.some(p => p.name.toLowerCase() === name.trim().toLowerCase())) {
      toast({ variant: "destructive", title: "Nama Duplikat", description: "Seseorang dengan nama ini sudah ada." });
      return;
    }
    handleStateChange(draft => {
      draft.people.push({ id: `person-${Date.now()}`, name: name.trim() });
    });
  };

  const handleRemovePerson = (id: string) => {
    if (billState.people.length <= 1) {
      toast({ variant: "destructive", title: "Tidak Dapat Menghapus", description: "Setidaknya harus ada satu orang di tagihan." });
      return;
    }
    handleStateChange(draft => {
      draft.people = draft.people.filter(p => p.id !== id);
      draft.orders.forEach(order => {
        order.personIds = order.personIds.filter(personId => personId !== id);
      });
      // Clean up orders that no longer have anyone assigned
      draft.orders = draft.orders.filter(order => order.personIds.length > 0);
    });
  };

  const handleAddMenuItem = (name: string, price: number) => {
    if (!name.trim() || price <= 0) {
      toast({ variant: "destructive", title: "Item Tidak Valid", description: "Harap berikan nama dan harga yang valid." });
      return;
    }
    handleStateChange(draft => {
      draft.menu.push({ id: `menu-${Date.now()}`, name: name.trim(), price });
    });
  };

  const handleAssignItem = (menuItemId: string, personIds: string[]) => {
    if (personIds.length === 0) {
      toast({ variant: "destructive", title: "Tidak ada yang dipilih", description: "Harap tetapkan item ke setidaknya satu orang." });
      return;
    }
    handleStateChange(draft => {
      draft.orders.push({ id: `order-${Date.now()}`, menuItemId, personIds });
    });
  };
  
  const handleRemoveOrder = (orderId: string) => {
    handleStateChange(draft => {
        draft.orders = draft.orders.filter(order => order.id !== orderId);
    });
  };

  const handleCostsChange = (newCosts: Partial<typeof billState.costs>) => {
    handleStateChange(draft => {
      draft.costs = { ...draft.costs, ...newCosts };
    });
  };
  
  const handleReset = () => {
    setBillState(initialBillState);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    toast({ title: "Tagihan Dihapus", description: "Tagihan telah diatur ulang ke keadaan semula." });
  }

  if (!isMounted) {
    return (
        <div className="p-4">
            <p>Memuat...</p>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent className="p-2 space-y-4">
          <PeoplePanel
            people={billState.people}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
          />
          <MenuPanel
            menu={billState.menu}
            people={billState.people}
            onAddMenuItem={handleAddMenuItem}
            onAssignItem={handleAssignItem}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b md:hidden">
            <h1 className="text-xl font-bold">BagiRata Pro</h1>
            <SidebarTrigger asChild>
                <Button variant="ghost" size="icon">
                    <PanelLeft />
                </Button>
            </SidebarTrigger>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              <OrdersPanel
                people={billState.people}
                menu={billState.menu}
                orders={billState.orders}
                onRemoveOrder={handleRemoveOrder}
              />
              <SummaryPanel
                costs={billState.costs}
                summaryData={calculatedTotals.summary}
                grandTotal={calculatedTotals.grandTotal}
                onCostsChange={handleCostsChange}
                onReset={handleReset}
                fullBillState={billState}
              />
            </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
