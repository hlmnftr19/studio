"use client";

import React from 'react';
import type { Costs, CalculatedEntry, BillState } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { FileDown, Printer, RotateCcw, Share2, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SummaryPanelProps = {
  costs: Costs;
  summaryData: CalculatedEntry[];
  grandTotal: number;
  onCostsChange: (newCosts: Partial<Costs>) => void;
  onReset: () => void;
  fullBillState: BillState;
};

export function SummaryPanel({ costs, summaryData, grandTotal, onCostsChange, onReset, fullBillState }: SummaryPanelProps) {
    const { toast } = useToast();

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof Costs) => {
        const value = e.target.value;
        onCostsChange({ [key]: value === '' ? 0 : parseFloat(value) });
    };
    
    const handlePrint = () => {
        window.print();
    };

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            toast({ title: 'Link Copied!', description: 'A shareable link has been copied to your clipboard.' });
        }, () => {
            toast({ variant: 'destructive', title: 'Failed to copy', description: 'Could not copy the link to your clipboard.' });
        });
    }

    const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Person,Subtotal,Shared Costs,Total,Rounded Total\r\n";

        summaryData.forEach(entry => {
            const row = [entry.personName, entry.subtotal.toFixed(2), entry.sharedCosts.toFixed(2), entry.total.toFixed(2), entry.rounded.toFixed(2)].join(",");
            csvContent += row + "\r\n";
        });
        
        const totalRow = ["GRAND TOTAL", "", "", grandTotal.toFixed(2), summaryData.reduce((acc, p) => acc + p.rounded, 0).toFixed(2)].join(",");
        csvContent += totalRow + "\r\n";

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "bill_summary.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>3. Summary & Costs</CardTitle>
        <CardDescription>Adjust final costs and see the breakdown.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="tax">Tax (%)</Label>
                <Input id="tax" type="number" value={costs.tax} onChange={(e) => handleNumberChange(e, 'tax')} placeholder="e.g., 8" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="discount">Discount (%)</Label>
                <Input id="discount" type="number" value={costs.discount} onChange={(e) => handleNumberChange(e, 'discount')} placeholder="e.g., 10" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="service">Service/Shipping ($)</Label>
                <Input id="service" type="number" value={costs.service} onChange={(e) => handleNumberChange(e, 'service')} placeholder="e.g., 5" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="other">Other Costs ($)</Label>
                <Input id="other" type="number" value={costs.other} onChange={(e) => handleNumberChange(e, 'other')} placeholder="e.g., 2.50" />
            </div>
        </div>

        <Separator />
        
        <div className="printable-area">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Person</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right font-bold">Rounded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summaryData.map(entry => (
                <TableRow key={entry.personId}>
                  <TableCell className="font-medium">{entry.personName}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{formatCurrency(entry.subtotal)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(entry.total)}</TableCell>
                  <TableCell className="text-right font-bold text-primary-foreground/90">{formatCurrency(entry.rounded)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
                <TableRow>
                    <TableCell colSpan={3} className="font-bold">Grand Total</TableCell>
                    <TableCell className="text-right font-bold text-lg text-primary-foreground/90">{formatCurrency(summaryData.reduce((acc, p) => acc + p.rounded, 0))}</TableCell>
                </TableRow>
            </TableFooter>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2 no-print">
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={handleExportCSV} variant="secondary"><FileDown className="mr-2"/>Export CSV</Button>
            <Button onClick={handlePrint} variant="secondary"><Printer className="mr-2"/>Print</Button>
            <Button onClick={handleShare} variant="secondary"><Share2 className="mr-2"/>Share</Button>
            <Button onClick={onReset} variant="destructive" className="bg-destructive/90"><RotateCcw className="mr-2"/>Clear Bill</Button>
          </div>
      </CardFooter>
    </Card>
  );
}
