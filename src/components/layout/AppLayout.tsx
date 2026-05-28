'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Ticket,
  ShieldCheck,
  LogOut,
  Wrench,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';

  const NAV_ITEMS = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/tickets', label: 'Mis Tickets', icon: Ticket },
    { href: '/sla', label: 'Gestión SLA', icon: ShieldCheck },
  ];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const initials = `${user.nombre[0]}${user.apellido[0]}`.toUpperCase();

  return (
    <TooltipProvider delayDuration={0}>
      <div className="min-h-screen bg-slate-950 flex">
        {/* Sidebar */}
        <aside className="w-16 lg:w-60 flex flex-col bg-slate-900 border-r border-slate-800 shrink-0">
          {/* Logo */}
          <div className="h-16 flex items-center px-4 border-b border-slate-800 gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="font-syne font-bold text-white hidden lg:block">SLA-TCK</span>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-2 py-4 space-y-1">
            {(function items() {
              const arr = [...NAV_ITEMS];
              if (user?.idRol === 1) arr.push({ href: '/admin', label: 'Administración', icon: LayoutDashboard });
              return arr;
            })().map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              return (
                <Tooltip key={href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                        active
                          ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                      )}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="hidden lg:block">{label}</span>
                      {active && <ChevronRight className="w-3 h-3 ml-auto hidden lg:block text-cyan-500" />}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="lg:hidden">
                    {label}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>

          {/* User */}
          <div className="p-2 border-t border-slate-800">
            <div className="flex items-center gap-3 px-2 py-2">
              <Avatar className="w-8 h-8 shrink-0 bg-cyan-500/20 border border-cyan-500/30">
                <AvatarFallback className="text-xs text-cyan-400 bg-transparent">{initials}</AvatarFallback>
              </Avatar>
              <div className="hidden lg:block flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {user.nombre} {user.apellido}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="w-full justify-start gap-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 mt-1"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:block text-sm">Cerrar sesión</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="lg:hidden">
                Cerrar sesión
              </TooltipContent>
            </Tooltip>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </TooltipProvider>
  );
}
