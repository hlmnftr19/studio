import BillSplitterPro from '@/components/bill-splitter-pro/BillSplitterPro';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function Home() {
  return (
    <div className="h-full">
      <SidebarProvider defaultOpen={false}>
        <BillSplitterPro />
      </SidebarProvider>
    </div>
  );
}
