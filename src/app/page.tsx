import BillSplitterPro from '@/components/bill-splitter-pro/BillSplitterPro';

export default function Home() {
  return (
    <div className="h-full">
      <div className="text-center py-4 border-b hidden md:block">
        <h1 className="text-3xl font-bold font-headline tracking-tight text-primary-foreground/90">BagiRata Pro</h1>
        <p className="text-muted-foreground mt-1">Cara termudah untuk membagi tagihan dengan teman dan keluarga.</p>
      </div>
      <BillSplitterPro />
    </div>
  );
}
