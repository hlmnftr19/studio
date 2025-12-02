"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { BillState, CalculatedEntry, MenuItem as MenuItemType, OrderItem, Person, Restaurant } from '@/lib/types';
import { initialRestaurants } from '@/lib/placeholder-data';
import { PeoplePanel } from './PeoplePanel';
import { OrdersPanel } from './OrdersPanel';
import { SummaryPanel } from './SummaryPanel';
import { RestaurantPanel } from './RestaurantPanel';
import { HistoryDrawer } from './HistoryDrawer';
import { useToast } from '@/hooks/use-toast';
import { produce } from 'immer';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '../ui/button';
import { PanelLeft, Users, History as HistoryIcon, LogIn, User as UserIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { nanoid } from 'nanoid';
import { useUser, useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';


const CURRENT_BILL_STORAGE_KEY = 'billSplitterProState';
const HISTORY_STORAGE_KEY = 'billSplitterProHistory';

const initialBillState: BillState = {
  id: nanoid(),
  people: [{ id: 'person-1', name: 'Anda' }],
  restaurants: initialRestaurants,
  activeRestaurantId: initialRestaurants[0]?.id || null,
  orders: [],
  costs: { tax: 8, discount: 0, service: 0, other: 0, taxCalculation: 'before_service' },
  date: new Date().toISOString(),
};

export default function BillSplitterPro() {
  const [billState, setBillState] = useState<BillState>(initialBillState);
  const [history, setHistory] = useState<BillState[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const [visiblePersonIds, setVisiblePersonIds] = useState<string[]>([]);
  const [isPeopleSelectorOpen, setPeopleSelectorOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const { user, loading } = useUser();
  const auth = useAuth();


  const handleLogin = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: 'Login Berhasil', description: 'Anda berhasil masuk.' });
    } catch (error) {
      console.error("Error signing in with Google", error);
      toast({ variant: "destructive", title: 'Login Gagal', description: 'Terjadi kesalahan saat mencoba masuk.' });
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: 'Logout Berhasil', description: 'Anda telah keluar.' });
    } catch (error) {
      console.error("Error signing out", error);
      toast({ variant: "destructive", title: 'Logout Gagal', description: 'Terjadi kesalahan saat mencoba keluar.' });
    }
  };


  useEffect(() => {
    try {
      // Load current bill
      const savedState = localStorage.getItem(CURRENT_BILL_STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState) as BillState;
        if (parsedState && typeof parsedState === 'object' && parsedState.people && parsedState.restaurants && parsedState.orders && parsedState.costs) {
          if (!parsedState.id) parsedState.id = nanoid();
          if (!parsedState.date) parsedState.date = new Date().toISOString();
          if (!parsedState.costs.taxCalculation) parsedState.costs.taxCalculation = 'before_service';
          
          setBillState(parsedState);
          setVisiblePersonIds(parsedState.people.map((p: Person) => p.id));
        } else {
            // If state is malformed, start fresh but try to keep restaurants
            const restaurants = (parsedState as any)?.restaurants || initialRestaurants;
            const activeRestaurantId = (parsedState as any)?.activeRestaurantId || restaurants[0]?.id || null;
            const freshState = {
                ...initialBillState,
                id: nanoid(),
                restaurants,
                activeRestaurantId
            };
            setBillState(freshState);
            setVisiblePersonIds(freshState.people.map(p => p.id));
        }
      } else {
        setBillState({ ...initialBillState, id: nanoid() });
        setVisiblePersonIds(initialBillState.people.map(p => p.id));
      }

      // Load history
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if(savedHistory) {
          const parsedHistory = JSON.parse(savedHistory) as BillState[];
          if(Array.isArray(parsedHistory)){
              setHistory(parsedHistory);
          }
      }

    } catch (error) {
      console.error("Failed to load state from localStorage", error);
      const freshState = { ...initialBillState, id: nanoid() };
      setBillState(freshState);
      setHistory([]);
      setVisiblePersonIds(freshState.people.map(p => p.id));
    } finally {
      setIsMounted(true);
    }
  }, []);
  
  useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem(CURRENT_BILL_STORAGE_KEY, JSON.stringify(billState));
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
      } catch (error) {
        console.error("Failed to save state to localStorage", error);
        toast({
            variant: "destructive",
            title: "Gagal Menyimpan Status",
            description: "Tidak dapat menyimpan perubahan Anda ke penyimpanan lokal."
        })
      }
    }
  }, [billState, history, isMounted, toast]);

  const activeMenu = useMemo(() => {
    const activeRestaurant = billState.restaurants.find(r => r.id === billState.activeRestaurantId);
    return activeRestaurant ? activeRestaurant.menu : [];
  }, [billState.restaurants, billState.activeRestaurantId]);

  const handleStateChange = useCallback((updater: (draft: BillState) => void) => {
    setBillState(produce(updater));
  }, []);

  const calculatedTotals = useMemo(() => {
    const personSubtotals: Record<string, number> = {};
    const personItems: Record<string, { name: string; quantity: number; splitCount: number }[]> = {};
    billState.people.forEach(p => {
        personSubtotals[p.id] = 0;
        personItems[p.id] = [];
    });

    billState.orders.forEach(order => {
        const menuItem = activeMenu.find(m => m.id === order.menuItemId);
        if (!menuItem) return;

        if (order.type === 'split') {
            if (order.personIds.length > 0) {
                const sharePrice = menuItem.price / order.personIds.length;
                order.personIds.forEach(personId => {
                    if (personSubtotals[personId] !== undefined) {
                        personSubtotals[personId] += sharePrice;
                        
                        let itemEntry = personItems[personId].find(i => i.name === menuItem.name && i.splitCount > 0);
                        if (!itemEntry) {
                            personItems[personId].push({ name: menuItem.name, quantity: 1, splitCount: order.personIds.length });
                        }
                    }
                });
            }
        } else if (order.type === 'quantity') {
            const personId = order.personIds[0];
            if (personSubtotals[personId] !== undefined) {
                personSubtotals[personId] += menuItem.price * order.quantity;

                let itemEntry = personItems[personId].find(i => i.name === menuItem.name && i.splitCount === 0);
                if (itemEntry) {
                    itemEntry.quantity += order.quantity;
                } else {
                    personItems[personId].push({ name: menuItem.name, quantity: order.quantity, splitCount: 0 });
                }
            }
        }
    });


    const totalSubtotal = Object.values(personSubtotals).reduce((sum, val) => sum + val, 0);

    if (totalSubtotal === 0) {
      const summary: CalculatedEntry[] = billState.people.map(p => ({
        personId: p.id,
        personName: p.name,
        items: [],
        subtotal: 0,
        discountShare: 0,
        serviceShare: 0,
        taxShare: 0,
        otherShare: 0,
        total: 0,
        rounded: 0,
      }));
      return { summary, grandTotal: 0, taxAmount: 0, grandTotalRounded: 0 };
    }
    
    const { tax, discount, service, other, taxCalculation } = billState.costs;

    // The base for tax calculation
    const subtotalAfterDiscount = totalSubtotal - discount;
    
    let taxBase = subtotalAfterDiscount;
    if (taxCalculation === 'after_service') {
        taxBase += service;
    }

    const taxAmount = taxBase * (tax / 100);

    const summary: CalculatedEntry[] = billState.people.map(p => {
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
      
      return {
        personId: p.id,
        personName: p.name,
        items: personItems[p.id] || [],
        subtotal,
        discountShare,
        serviceShare,
        taxShare,
        otherShare,
        total,
        rounded: Math.ceil(total),
      };
    });

    const grandTotal = summary.reduce((sum, entry) => sum + entry.total, 0);
    const grandTotalRounded = summary.reduce((acc, p) => acc + p.rounded, 0);

    return { summary, grandTotal, taxAmount, grandTotalRounded };
  }, [billState, activeMenu]);

  const handleAddPerson = (name: string) => {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Nama Tidak Valid", description: "Nama orang tidak boleh kosong." });
      return;
    }
    if (billState.people.some(p => p.name.toLowerCase() === name.trim().toLowerCase())) {
      toast({ variant: "destructive", title: "Nama Duplikat", description: "Seseorang dengan nama ini sudah ada." });
      return;
    }
    let newPersonId = '';
    handleStateChange(draft => {
      const person = { id: `person-${Date.now()}`, name: name.trim() };
      draft.people.push(person);
      newPersonId = person.id;
    });
    // Also add the new person to the visible list
    setVisiblePersonIds(prev => [...prev, newPersonId]);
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
      draft.orders = draft.orders.filter(order => order.personIds.length > 0);
    });
    setVisiblePersonIds(prev => prev.filter(pid => pid !== id));
  };

  const handleAddMenuItem = (name: string, price: number) => {
    if (!name.trim() || price <= 0) {
      toast({ variant: "destructive", title: "Item Tidak Valid", description: "Harap berikan nama dan harga yang valid." });
      return;
    }
    handleStateChange(draft => {
      const activeRestaurant = draft.restaurants.find(r => r.id === draft.activeRestaurantId);
      if (activeRestaurant) {
        activeRestaurant.menu.push({ id: `menu-${Date.now()}`, name: name.trim(), price });
      }
    });
  };

  const handleUpdateMenuItem = (id: string, name: string, price: number) => {
    if (!name.trim() || price <= 0) {
      toast({ variant: "destructive", title: "Item Tidak Valid", description: "Harap berikan nama dan harga yang valid." });
      return;
    }
    handleStateChange(draft => {
      const activeRestaurant = draft.restaurants.find(r => r.id === draft.activeRestaurantId);
      if (activeRestaurant) {
        const itemIndex = activeRestaurant.menu.findIndex(item => item.id === id);
        if (itemIndex > -1) {
          activeRestaurant.menu[itemIndex] = { ...activeRestaurant.menu[itemIndex], name, price };
        }
      }
    });
  };
  
  const handleAssignItem = (menuItemId: string, personId: string) => {
    handleStateChange(draft => {
      const existingOrder = draft.orders.find(o => o.menuItemId === menuItemId && o.personIds.length === 1 && o.personIds[0] === personId && o.type === 'quantity');

      if (existingOrder) {
        existingOrder.quantity += 1;
      } else {
        const existingSplitOrder = draft.orders.find(o => o.menuItemId === menuItemId && o.type === 'split');
        if (existingSplitOrder) {
          if (!existingSplitOrder.personIds.includes(personId)) {
            existingSplitOrder.personIds.push(personId);
          }
        } else {
          draft.orders.push({ id: `order-${Date.now()}`, menuItemId, personIds: [personId], type: 'split', quantity: 1 });
        }
      }
    });
  };

  const handleUpdateOrder = (orderId: string, updates: Partial<OrderItem>) => {
    handleStateChange(draft => {
      const order = draft.orders.find(o => o.id === orderId);
      if (order) {
        Object.assign(order, updates);
      }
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
  
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      handleStateChange(draft => {
        draft.date = date.toISOString();
      });
    }
  };

  const handleFinalizeAndSave = () => {
    if (calculatedTotals.grandTotal === 0) {
      toast({ variant: 'destructive', title: 'Tagihan Kosong', description: 'Tidak dapat menyimpan tagihan kosong ke riwayat.' });
      return;
    }
    
    // Add current bill to history
    setHistory(prevHistory => [{...billState, id: nanoid()}, ...prevHistory]);

    // Reset current bill state
    const newBill = {
      ...initialBillState,
      id: nanoid(), // new unique ID for the new bill
      people: [{ id: 'person-1', name: 'Anda' }], // Reset people
      restaurants: billState.restaurants, // Keep restaurants
      activeRestaurantId: billState.activeRestaurantId,
    };
    setBillState(newBill);
    setVisiblePersonIds(newBill.people.map(p => p.id));
    
    toast({ title: "Tagihan Disimpan", description: "Tagihan saat ini telah dipindahkan ke riwayat." });
  }

  const handleLoadFromHistory = (historyBill: BillState) => {
    setBillState(historyBill);
    setVisiblePersonIds(historyBill.people.map(p => p.id));
    setIsHistoryOpen(false);
    toast({ title: 'Riwayat Dimuat', description: 'Tagihan dari riwayat telah dimuat.' });
  };
  
  const handleDeleteFromHistory = (billId: string) => {
    setHistory(prev => prev.filter(b => b.id !== billId));
    toast({ title: 'Riwayat Dihapus', description: 'Tagihan yang dipilih telah dihapus dari riwayat.' });
  };

  const handleAddRestaurant = (name: string) => {
    handleStateChange(draft => {
      const newRestaurant: Restaurant = { id: `resto-${Date.now()}`, name, menu: [] };
      draft.restaurants.push(newRestaurant);
      draft.activeRestaurantId = newRestaurant.id;
    });
  };

  const handleSelectRestaurant = (id: string) => {
    handleStateChange(draft => {
      draft.activeRestaurantId = id;
      draft.orders = []; // Reset orders when changing restaurant
    });
  };

  const handleDeleteRestaurant = (id: string) => {
    handleStateChange(draft => {
      draft.restaurants = draft.restaurants.filter(r => r.id !== id);
      if (draft.activeRestaurantId === id) {
        draft.activeRestaurantId = draft.restaurants[0]?.id || null;
        draft.orders = [];
      }
    });
  };
  
  const handleTogglePersonVisibility = (personId: string) => {
    setVisiblePersonIds(prev =>
      prev.includes(personId) ? prev.filter(id => id !== personId) : [...prev, personId]
    );
  };
  
  const visiblePeople = useMemo(() => {
    return billState.people.filter(p => visiblePersonIds.includes(p.id));
  }, [billState.people, visiblePersonIds]);

  if (!isMounted) {
    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Memuat status tagihan...</p>
        </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <HistoryDrawer 
        isOpen={isHistoryOpen} 
        onOpenChange={setIsHistoryOpen}
        history={history}
        onLoadBill={handleLoadFromHistory}
        onDeleteBill={handleDeleteFromHistory}
        restaurants={billState.restaurants}
      />
      <Sidebar>
        <SidebarContent className="p-2 space-y-4">
          <PeoplePanel
            people={billState.people}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
          />
          <RestaurantPanel
            restaurants={billState.restaurants}
            activeRestaurantId={billState.activeRestaurantId}
            onAddRestaurant={handleAddRestaurant}
            onSelectRestaurant={handleSelectRestaurant}
            onDeleteRestaurant={handleDeleteRestaurant}
            menu={activeMenu}
            onAddMenuItem={handleAddMenuItem}
            onUpdateMenuItem={handleUpdateMenuItem}
            disabled={!billState.activeRestaurantId}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between gap-4 p-4 border-b no-print">
            <div className="flex items-center gap-4">
              <SidebarTrigger asChild>
                  <Button variant="ghost" size="icon">
                      <PanelLeft />
                  </Button>
              </SidebarTrigger>
              <h1 className="text-xl font-bold">BagiRata Pro</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setIsHistoryOpen(true)}>
                <HistoryIcon className="h-4 w-4" />
                <span className="sr-only">Buka Riwayat</span>
              </Button>
               {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                        <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      Keluar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button variant="outline" onClick={handleLogin} disabled={loading}>
                  {loading ? 'Memuat...' : <><LogIn className="mr-2 h-4 w-4" /> Masuk</>}
                </Button>
              )}
            </div>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
            <div className="grid grid-cols-1 gap-6 items-start">
              <div className="printable-area bg-card border rounded-lg p-4 space-y-4 no-print">
                <h2 className="text-2xl font-bold tracking-tight">Pembagian Pesanan</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select value={billState.activeRestaurantId || ''} onValueChange={handleSelectRestaurant}>
                    <SelectTrigger>
                        <SelectValue placeholder="Pilih restoran" />
                    </SelectTrigger>
                    <SelectContent>
                        {billState.restaurants.map(restaurant => (
                            <SelectItem key={restaurant.id} value={restaurant.id}>
                                {restaurant.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <Popover open={isPeopleSelectorOpen} onOpenChange={setPeopleSelectorOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                            <Users className="mr-2 h-4 w-4" />
                            Tampilkan Orang
                            {visiblePersonIds.length !== billState.people.length && (
                                <>
                                    <span className="mx-2">|</span>
                                    <Badge variant="secondary" className="mr-1">
                                        {visiblePersonIds.length} dari {billState.people.length} dipilih
                                    </Badge>
                                </>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                        <Command>
                            <CommandInput placeholder="Cari orang..." />
                            <CommandList>
                                <CommandEmpty>Tidak ada orang ditemukan.</CommandEmpty>
                                <CommandGroup>
                                    {billState.people.map((person) => (
                                        <CommandItem
                                            key={person.id}
                                            onSelect={() => handleTogglePersonVisibility(person.id)}
                                            className="cursor-pointer"
                                        >
                                            <Checkbox
                                                checked={visiblePersonIds.includes(person.id)}
                                                className="mr-2"
                                                aria-label={`Pilih ${person.name}`}
                                            />
                                            <span>{person.name}</span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                  </Popover>

                </div>
              </div>
              <div className="printable-area bg-card border rounded-lg no-print">
                <OrdersPanel
                    people={visiblePeople}
                    menu={activeMenu}
                    orders={billState.orders}
                    onRemoveOrder={handleRemoveOrder}
                    onAssignItem={handleAssignItem}
                    onUpdateOrder={handleUpdateOrder}
                    onRemovePerson={handleRemovePerson}
                />
              </div>
              <SummaryPanel
                costs={billState.costs}
                summaryData={calculatedTotals.summary}
                grandTotal={calculatedTotals.grandTotal}
                taxAmount={calculatedTotals.taxAmount}
                grandTotalRounded={calculatedTotals.grandTotalRounded}
                onCostsChange={handleCostsChange}
                onFinalizeAndSave={handleFinalizeAndSave}
                fullBillState={billState}
                onDateChange={handleDateChange}
              />
            </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

    