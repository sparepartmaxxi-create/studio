'use client';
import React from 'react';
import Link from 'next/link';
import {
  Home,
  Package,
  PanelLeft,
  Search,
  Users,
  BarChart3,
  LogOut,
  UsersRound,
  ShoppingCart,
  ClipboardCheck,
  Calculator,
} from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { usePathname } from 'next/navigation';
import { useApp } from '../app-provider';
import { ThemeToggle } from '../theme-toggle';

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

export default function AdminHeader() {
  const pathname = usePathname();
  const { dispatch } = useApp();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const pathSegments = pathname.split('/').filter(Boolean);
  const breadcrumbItems = pathSegments.slice(1);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <nav className="grid gap-6 text-lg font-medium">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
             <div className="mt-auto">
                <div className="border-t -mx-2.5 my-6"></div>
                {bottomNavItems.map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                    >
                        <item.icon className="h-5 w-5" />
                        {item.label}
                    </Link>
                ))}
             </div>
          </nav>
        </SheetContent>
      </Sheet>
      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/admin/dashboard">Admin</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {breadcrumbItems.map((segment, index) => (
            <React.Fragment key={`${segment}-${index}`}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage className="capitalize">{segment}</BreadcrumbPage>
                </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="relative ml-auto flex-1 md:grow-0">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search..."
          className="w-full rounded-lg bg-muted pl-8 md:w-[200px] lg:w-[320px]"
        />
      </div>
      <ThemeToggle />
    </header>
  );
}
