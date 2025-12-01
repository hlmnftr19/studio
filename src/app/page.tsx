import BillSplitterPro from '@/components/bill-splitter-pro/BillSplitterPro';

export default function Home() {
  return (
    <main className="container mx-auto p-2 sm:p-4 md:p-6 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline tracking-tight text-primary-foreground/90">BagiRata Pro</h1>
        <p className="text-muted-foreground mt-2">Cara termudah untuk membagi tagihan dengan teman dan keluarga.</p>
      </header>
      <BillSplitterPro />
    </main>
  );
}
