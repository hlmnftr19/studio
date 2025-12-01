"use client";

import React, { useState } from 'react';
import type { Person } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus, X } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

type PeoplePanelProps = {
  people: Person[];
  onAddPerson: (name: string) => void;
  onRemovePerson: (id: string) => void;
};

export function PeoplePanel({ people, onAddPerson, onRemovePerson }: PeoplePanelProps) {
  const [newName, setNewName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPerson(newName);
    setNewName('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Orang</CardTitle>
        <CardDescription>Tambahkan semua orang yang berbagi tagihan.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAdd} className="flex items-center gap-2 mb-4">
          <Input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="cth., Jane Doe"
            aria-label="Nama orang baru"
          />
          <Button type="submit" size="icon" aria-label="Tambah orang">
            <UserPlus className="h-4 w-4" />
          </Button>
        </form>
        <ScrollArea className="h-40">
          <div className="space-y-2 pr-4">
            {people.map((person) => (
              <div
                key={person.id}
                className="flex items-center justify-between p-2 rounded-md bg-secondary"
              >
                <span className="font-medium text-secondary-foreground">{person.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onRemovePerson(person.id)}
                  aria-label={`Hapus ${person.name}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
