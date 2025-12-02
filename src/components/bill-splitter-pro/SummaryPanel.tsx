
"use client";

import React from 'react';
import type { Costs, CalculatedEntry, BillState } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { formatCurrency, cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { FileDown, Printer, Share2, Calendar as CalendarIcon, Wallet, Utensils, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

type SummaryPanelProps = {
  costs: Costs;
  summaryData: CalculatedEntry[];
  grandTotal: number;
  taxAmount: number;
  grandTotalRounded: number;
  onCostsChange: (newCosts: Partial<Costs>) => void;
  onFinalizeAndSave: () => void;
  fullBillState: BillState;
  onDateChange: (date: Date | undefined) => void;
};

export function SummaryPanel({ 
    costs, 
    summaryData, 
    grandTotal, 
    taxAmount,
    grandTotalRounded,
    onCostsChange, 
    onFinalizeAndSave,
    fullBillState,
    onDateChange
}: SummaryPanelProps) {
    const { toast } = useToast();
    const billDate = new Date(fullBillState.date);
    const activeSummaryData = summaryData.filter(entry => entry.subtotal > 0);
    const activeRestaurant = fullBillState.restaurants.find(r => r.id === fullBillState.activeRestaurantId);


    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof Costs) => {
        const value = e.target.value;
        // Allow empty input for clearing, otherwise parse as float
        onCostsChange({ [key]: value === '' ? 0 : parseFloat(value) });
    };
    
    const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>, key: keyof Costs) => {
        const value = e.target.value;
        if (value) {
            onCostsChange({ [key]: parseFloat(value) });
        }
    };


    const handleTaxCalcChange = (value: 'before_service' | 'after_service') => {
        onCostsChange({ taxCalculation: value });
    };
    
    const handlePrint = () => {
        window.print();
    };

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            toast({ title: 'Tautan Disalin!', description: 'Tautan yang dapat dibagikan telah disalin ke papan klip Anda.' });
        }, () => {
            toast({ variant: 'destructive', title: 'Gagal menyalin', description: 'Tidak dapat menyalin tautan ke papan klip Anda.' });
        });
    }

    const handleExportCSV = () => {
        const restaurantName = activeRestaurant ? activeRestaurant.name : "N/A";
        const formattedDate = format(billDate, "PPPP", { locale: id });
    
        let csvContent = "data:text/csv;charset=utf-8,";
    
        // Add header info
        csvContent += `Rincian Pembayaran untuk:,"${restaurantName}"\r\n`;
        csvContent += `Tanggal:,"${formattedDate}"\r\n`;
        csvContent += "\r\n"; // Add a blank line for separation
    
        // Add table headers
        csvContent += "Nama Orang,Items,Subtotal,Diskon,Layanan,Pajak,Lainnya,Total,Total Dibulatkan\r\n";
    
        // Add data rows
        activeSummaryData.forEach(entry => {
            const itemsString = entry.items.map(item => {
                let text = item.name;
                if (item.quantity > 1) text += ` (x${item.quantity})`;
                if (item.splitCount > 1) text += ` (dibagi ${item.splitCount})`;
                return text;
            }).join('; ');

            const row = [
                `"${entry.personName}"`,
                `"${itemsString}"`,
                entry.subtotal, 
                entry.discountShare, 
                entry.serviceShare,
                entry.taxShare,
                entry.otherShare,
                entry.total, 
                entry.rounded
            ].join(",");
            csvContent += row + "\r\n";
        });
        
        // Add footer/total row
        const totalSubtotal = summaryData.reduce((acc, p) => acc + p.subtotal, 0);
        const totalItems = activeSummaryData.flatMap(p => p.items).map(i => i.name).join('; ');

        const totalRow = [
            "GRAND TOTAL",
            `"${totalItems}"`,
            totalSubtotal,
            summaryData.reduce((acc, p) => acc + p.discountShare, 0),
            summaryData.reduce((acc, p) => acc + p.serviceShare, 0),
            summaryData.reduce((acc, p) => acc + p.taxShare, 0),
            summaryData.reduce((acc, p) => acc + p.otherShare, 0),
            grandTotal, 
            grandTotalRounded
        ].join(",");
        csvContent += totalRow + "\r\n";
    
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `rincian_tagihan_${restaurantName.replace(/\s/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  
  return (
    <div className="space-y-6">
      <Card className="no-print">
        <CardHeader>
          <div className="flex justify-between items-start">
              <div>
                  <CardTitle>Biaya Tambahan</CardTitle>
                  <CardDescription>Sesuaikan biaya akhir seperti pajak, layanan, dan diskon.</CardDescription>
              </div>
              <Popover>
                  <PopoverTrigger asChild>
                      <Button
                          variant={"outline"}
                          className={cn(
                              "w-[240px] justify-start text-left font-normal",
                              !billDate && "text-muted-foreground"
                          )}
                      >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {billDate ? format(billDate, "PPP", { locale: id }) : <span>Pilih tanggal</span>}
                      </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                          mode="single"
                          selected={billDate}
                          onSelect={onDateChange}
                          initialFocus
                      />
                  </PopoverContent>
              </Popover>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="space-y-2">
                  <Label htmlFor="tax">Pajak (%)</Label>
                  <Input id="tax" type="number" value={costs.tax === 0 ? '' : costs.tax} onChange={(e) => handleNumberChange(e, 'tax')} onBlur={(e) => handleInputBlur(e, 'tax')} placeholder="cth., 8" />
                  <p className="text-xs text-muted-foreground">Jumlah Pajak: {formatCurrency(taxAmount)}</p>
              </div>
              <div className="space-y-2">
                  <Label htmlFor="service">Layanan/Pengiriman (Rupiah)</Label>
                  <Input id="service" type="number" value={costs.service === 0 ? '' : costs.service} onChange={(e) => handleNumberChange(e, 'service')} onBlur={(e) => handleInputBlur(e, 'service')} placeholder="cth., 20000" />
              </div>
              <div className="space-y-2">
                  <Label htmlFor="discount">Diskon (Rupiah)</Label>
                  <Input id="discount" type="number" value={costs.discount === 0 ? '' : costs.discount} onChange={(e) => handleNumberChange(e, 'discount')} onBlur={(e) => handleInputBlur(e, 'discount')} placeholder="cth., 5000" />
              </div>
              <div className="space-y-2">
                  <Label htmlFor="other">Biaya Lainnya (Rupiah)</Label>
                  <Input id="other" type="number" value={costs.other === 0 ? '' : costs.other} onChange={(e) => handleNumberChange(e, 'other')} onBlur={(e) => handleInputBlur(e, 'other')} placeholder="cth., 2500" />
              </div>
          </div>

          <div className="space-y-3">
              <Label>Opsi Perhitungan Pajak</Label>
              <RadioGroup 
                  value={costs.taxCalculation} 
                  onValueChange={handleTaxCalcChange} 
                  className="flex space-x-4"
              >
                  <div className="flex items-center space-x-2">
                      <RadioGroupItem value="before_service" id="before_service" />
                      <Label htmlFor="before_service" className="font-normal">Sebelum biaya layanan</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                      <RadioGroupItem value="after_service" id="after_service" />
                      <Label htmlFor="after_service" className="font-normal">Setelah biaya layanan</Label>
                  </div>
              </RadioGroup>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                    <CardTitle>Rincian Pembayaran</CardTitle>
                    <CardDescription>Rincian total pembayaran untuk setiap orang.</CardDescription>
                    <div className="mt-2 space-y-1">
                      <p className="text-sm text-foreground/80 flex items-center font-medium">
                          <Utensils className="mr-2 h-4 w-4" />
                          {activeRestaurant ? activeRestaurant.name : 'Restoran belum dipilih'}
                      </p>
                      <p className="text-sm text-foreground/80 flex items-center font-medium">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(billDate, "PPPP", { locale: id })}
                      </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <Wallet className="h-4 w-4"/>
                    Total Tagihan: <span className="font-bold text-lg text-primary-foreground/90">{formatCurrency(grandTotalRounded)}</span>
                </div>
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Nama Orang</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right text-red-600">Diskon</TableHead>
                <TableHead className="text-right text-green-600">Layanan</TableHead>
                <TableHead className="text-right">Pajak</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right font-bold">Dibulatkan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeSummaryData.length > 0 ? activeSummaryData.map(entry => (
                <TableRow key={entry.personId}>
                  <TableCell className="font-medium align-top">{entry.personName}</TableCell>
                  <TableCell className="text-muted-foreground align-top">
                    {entry.items.map((item, index) => (
                      <div key={index} className="whitespace-nowrap">
                        {item.name}
                        {item.quantity > 1 && ` (x${item.quantity})`}
                        {item.splitCount > 1 && ` (dibagi ${item.splitCount})`}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground align-top">{formatCurrency(entry.subtotal)}</TableCell>
                  <TableCell className="text-right text-red-600 align-top">-{formatCurrency(entry.discountShare)}</TableCell>
                  <TableCell className="text-right text-green-600 align-top">+{formatCurrency(entry.serviceShare)}</TableCell>
                  <TableCell className="text-right align-top">+{formatCurrency(entry.taxShare)}</TableCell>
                  <TableCell className="text-right align-top">{formatCurrency(entry.total)}</TableCell>
                  <TableCell className="text-right font-bold text-primary-foreground/90 align-top">{formatCurrency(entry.rounded)}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    Tidak ada pesanan untuk ditampilkan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-2 no-print pt-6">
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={handleExportCSV} variant="secondary"><FileDown className="mr-2"/>Ekspor CSV</Button>
              <Button onClick={handlePrint} variant="secondary"><Printer className="mr-2"/>Cetak</Button>
              <Button onClick={handleShare} variant="secondary"><Share2 className="mr-2"/>Bagikan</Button>
              <Button onClick={onFinalizeAndSave} variant="default" className="bg-green-600 hover:bg-green-700"><Save className="mr-2"/>Selesaikan & Simpan</Button>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}

    