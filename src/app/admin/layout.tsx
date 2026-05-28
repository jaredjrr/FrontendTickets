'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, BarChart, Users, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin/users', label: 'Crear Usuarios', icon: Users },
  { href: '/sla', label: 'Gestión SLA', icon: BarChart },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace('/login');
    }
  }, [user, isLoading, isAdmin, router]);

  if (isLoading || !isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <p className="text-white">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-900 font-dm">
      {/* Sidebar para Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-950 p-4 border-r border-slate-800/50">
        <div className="flex items-center gap-2 mb-10 px-2">
          <span className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500" />
          <h1 className="text-xl font-bold text-white tracking-wide font-syne">Admin Panel</h1>
        </div>
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white',
                pathname === item.href && 'bg-slate-800 text-white'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <Button onClick={logout} variant="ghost" className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800">
            <LogOut className="mr-3 h-5 w-5" /> Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Contenido Principal y Header para Móvil */}
      <div className="flex flex-1 flex-col">
        <header className="md:hidden flex items-center justify-between bg-slate-950 p-4 border-b border-slate-800/50">
          <h1 className="text-lg font-bold text-white">Admin Panel</h1>
          <Button onClick={() => setSidebarOpen(!isSidebarOpen)} variant="ghost" size="icon">
            {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </header>

        {/* Sidebar para Móvil */}
        {isSidebarOpen && (
          <aside className="md:hidden bg-slate-950 p-4 border-b border-slate-800/50">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white',
                    pathname === item.href && 'bg-slate-800 text-white'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ))}
              <Button onClick={logout} variant="ghost" className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800 mt-4">
                <LogOut className="mr-3 h-5 w-5" /> Cerrar Sesión
              </Button>
            </nav>
          </aside>
        )}

        {/* CONTENIDO CORREGIDO: w-full sin límites max-w-7xl */}
        <main className="flex-1 p-6 lg:p-8 bg-slate-900 w-full">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}