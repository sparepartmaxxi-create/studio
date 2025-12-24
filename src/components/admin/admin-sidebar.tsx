'use client';

import Link from 'next/link';
import {
  Bell,
  Home,
  Package,
  Users,
  BarChart3,
  UsersRound,
  LogOut,
  Settings,
  ShoppingCart,
  ClipboardCheck,
  Calculator,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Logo from '../logo';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useApp } from '../app-provider';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const navItems = [
  { href: '/admin/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/admin/transactions', icon: ShoppingCart, label: 'Transaksi' },
  { href: '/admin/products', icon: Package, label: 'Produk' },
  { href: '/admin/customers', icon: UsersRound, label: 'Pelanggan' },
  { href: '/admin/reports', icon: BarChart3, label: 'Laporan' },
  { href: '/admin/tasks', icon: ClipboardCheck, label: 'Tugas' },
  { href: '/admin/estimasi', icon: Calculator, label: 'Estimasi Biaya' },
];

const bottomNavItems = [
  { href: '/admin/users', icon: Users, label: 'Pengguna' },
]

export default function AdminSidebar() {
  const pathname = usePathname();
  const { state, dispatch } = useApp();
  const { currentUser } = state;

  return (
    <div className="hidden border-r bg-muted/40 md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold">
            <Logo className="h-8 w-auto text-primary" />
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="ml-auto h-8 w-8 relative">
                <Bell className="h-4 w-4" />
                <span className="absolute top-0 right-0 inline-flex h-3 w-3 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive/75 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
                </span>
                <span className="sr-only">Buka notifikasi</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifikasi</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <div className="flex flex-col">
                  <p className="font-semibold">Tugas Baru</p>
                  <p className="text-xs text-muted-foreground">Stok Opname ditugaskan untuk Budi Kasir.</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="flex flex-col">
                  <p className="font-semibold">Stok Hampir Habis</p>
                  <p className="text-xs text-muted-foreground">Oli Mesin MPX tersisa 5 buah.</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
               <DropdownMenuItem className="justify-center text-sm text-muted-foreground hover:text-foreground">
                Lihat semua notifikasi
               </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                  pathname.startsWith(item.href) && 'bg-muted text-primary'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t p-4">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4 mb-4">
                {bottomNavItems.map((item) => (
                <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname.startsWith(item.href) && 'bg-muted text-primary'
                    )}
                >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                </Link>
                ))}
            </nav>
            <Card>
                <CardHeader className="p-2 pt-0 md:p-4 flex flex-row items-center gap-4">
                    <Avatar className="h-10 w-10 border">
                        <AvatarImage src={`https://avatar.vercel.sh/${currentUser?.email}.png`} alt={currentUser?.name} />
                        <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-0.5">
                        <CardTitle className="text-sm font-medium leading-none font-headline">{currentUser?.name}</CardTitle>
                        <CardDescription className="text-xs">{currentUser?.email}</CardDescription>
                    </div>
                </CardHeader>
            </Card>
        </div>
      </div>
    </div>
  );
}
