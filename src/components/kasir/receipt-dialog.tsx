'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Transaction } from '@/lib/types';
import Logo from '../logo';
import { Separator } from '../ui/separator';
import { useApp } from '../app-provider';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer } from 'lucide-react';

interface ReceiptDialogProps {
  transaction: Transaction;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ReceiptDialog({ transaction, isOpen, onOpenChange }: ReceiptDialogProps) {
  const { state } = useApp();
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div ref={receiptRef} className="p-4 print:p-0">
          <DialogHeader className="text-center print:text-left">
            <div className="flex justify-center print:justify-start">
              <Logo className="h-8 w-auto" />
            </div>
            <DialogTitle className="font-headline text-lg print:text-base">
              Struk Belanja
            </DialogTitle>
            <DialogDescription className="print:hidden">
                Transaksi berhasil.
            </DialogDescription>
          </DialogHeader>
          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>No. Transaksi:</span>
              <span>{transaction.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span>Kasir:</span>
              <span>{state.currentUser?.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Tanggal:</span>
              <span>
                {new Date(transaction.createdAt).toLocaleString('id-ID')}
              </span>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="space-y-2">
            {transaction.items.map((item) => (
              <div key={item.productId} className="flex text-sm">
                <div className="flex-1">
                  <p>{item.name}</p>
                  <p className="text-muted-foreground">
                    {item.qty} x{' '}
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                    }).format(item.price)}
                  </p>
                </div>
                <p>
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format(item.subtotal)}
                </p>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0,
                }).format(transaction.total)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Metode Bayar:</span>
              <span>{transaction.paymentMethod}</span>
            </div>
          </div>
          <Separator className="my-4" />
          <p className="text-center text-xs text-muted-foreground">
            Terima kasih telah berbelanja!
          </p>
        </div>
        <DialogFooter className="print:hidden">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <Button type="button" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Cetak Struk
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
