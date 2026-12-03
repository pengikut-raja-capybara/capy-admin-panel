import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/navigation/Navbar';
import { Sidebar } from '@/components/navigation/Sidebar';

export function AdminLayout() {
  return (
    <div className="h-screen overflow-hidden flex bg-[#e6ebe9] dark:bg-[#0c111d] text-slate-800 dark:text-slate-100">
      <Sidebar />
      <div className="relative flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Navbar />
        <main className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
