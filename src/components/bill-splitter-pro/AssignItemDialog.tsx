"use client";

import React, { useState } from 'react';
import type { MenuItem, Person } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

type AssignItemDialogProps = {
  item: MenuItem;
  people: Person[];
  onAssign: (personIds: string[]) => void;
  onOpenChange: (open: boolean) => void;
};

export function AssignItemDialog({ item, people, onAssign, onOpenChange }: AssignItemDialogProps) {
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);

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

  const handleSubmit = () => {
    onAssign(selectedPeople);
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign "{item.name}"</DialogTitle>
          <DialogDescription>
            Select who is sharing this item. The cost ({formatCurrency(item.price)}) will be split among them.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="flex items-center justify-between mb-4">
            <Label className="font-semibold">Select People</Label>
            <Button variant="link" className="p-0 h-auto" onClick={handleSelectAll}>
              {selectedPeople.length === people.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
          <ScrollArea className="h-48 pr-4">
            <div className="space-y-3">
              {people.map(person => (
                <div key={person.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={`person-${person.id}`}
                    checked={selectedPeople.includes(person.id)}
                    onCheckedChange={(checked) => handleCheckboxChange(person.id, !!checked)}
                  />
                  <Label htmlFor={`person-${person.id}`} className="flex-grow font-normal cursor-pointer">
                    {person.name}
                  </Label>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={selectedPeople.length === 0}>Assign Item</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
