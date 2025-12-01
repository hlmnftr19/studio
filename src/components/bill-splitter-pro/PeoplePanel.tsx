"use client";

import React, { useState } from 'react';
import type { Person } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus, X } from 'lucide-react';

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
        <CardTitle>1. People</CardTitle>
        <CardDescription>Add everyone sharing the bill.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAdd} className="flex items-center gap-2 mb-4">
          <Input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g., Jane Doe"
            aria-label="New person's name"
          />
          <Button type="submit" size="icon" aria-label="Add person">
            <UserPlus className="h-4 w-4" />
          </Button>
        </form>
        <div className="space-y-2">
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
                aria-label={`Remove ${person.name}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
