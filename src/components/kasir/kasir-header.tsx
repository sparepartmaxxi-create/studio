'use client';
import Link from 'next/link';
import { LogOut, User, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useApp } from '../app-provider';
import Logo from '../logo';
import { ThemeToggle } from '../theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function KasirHeader() {
  const { state, dispatch } = useApp();
  const pathname = usePathname();
  const { currentUser } = state;

  const handleLogout = () => {
    // Since there is no login, we can't really log out.
    // Redirecting to the main page might be an option if login is re-added.
    window.location.href = '/';
  };
  
  const navLinks = [
    { href: '/kasir/dashboard', label: 'Transaksi' },
    { href: '/kasir/history', label: 'Riwayat' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href="/kasir/dashboard" className="flex items-center gap-2 text-lg font-semibold md:text-base">
          <Logo className="h-8 w-auto text-primary" />
          <span className="sr-only">maxxi pemalang</span>
        </Link>
        {navLinks.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={cn("transition-colors hover:text-foreground", pathname === link.href ? 'text-foreground' : 'text-muted-foreground')}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {/* Mobile Menu would go here */}
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex-1 sm:flex-initial">
          {/* Search can be added here if needed */}
        </div>
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={`https://avatar.vercel.sh/${currentUser?.email}.png`} alt={currentUser?.name} />
                <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <p>{currentUser?.name}</p>
              <p className="text-xs text-muted-foreground font-normal">{currentUser?.email}</p>
              </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4"/>
              Profil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => (window.location.href = '/kasir/history')}>
              <History className="mr-2 h-4 w-4"/>
              Riwayat
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4"/>
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
