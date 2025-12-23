'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Customer, Transaction } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Mail, Phone, Home } from 'lucide-react';

interface CustomerDetailDialogProps {
  customer: Customer;
  transactions: Transaction[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CustomerDetailDialog({
  customer,
  transactions,
  isOpen,
  onOpenChange,
}: CustomerDetailDialogProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            Detail Pelanggan
          </DialogTitle>
          <DialogDescription>
            Informasi lengkap dan riwayat transaksi untuk {customer.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-1 flex flex-col items-center text-center">
             <Avatar className="h-24 w-24 mb-4 text-3xl">
                <AvatarFallback>{customer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
             </Avatar>
             <h3 className="font-headline text-xl font-bold">{customer.name}</h3>
             <p className="text-sm text-muted-foreground">Bergabung sejak {new Date(customer.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long'})}</p>
          </div>
          <div className="md:col-span-2 space-y-4">
            <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{customer.email}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{customer.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                    <Home className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span>{customer.address}</span>
                </div>
            </div>
          </div>
        </div>
        <div>
          <h4 className="mb-2 font-headline text-lg font-semibold">
            Riwayat Transaksi
          </h4>
          <ScrollArea className="h-[200px] rounded-md border">
            {transactions.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">
                  Belum ada riwayat transaksi untuk pelanggan ini.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>ID Transaksi</TableHead>
                    <TableHead>Jumlah Item</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.transactionId}>
                      <TableCell>{formatDate(tx.createdAt)}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {tx.transactionId}
                      </TableCell>
                      <TableCell className="text-center">{tx.items.length}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(tx.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
