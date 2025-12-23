'use client';
import { useApp } from '@/components/app-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMemo } from 'react';
import type { Customer, Transaction } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface CreditCustomersProps {
    className?: string;
}

export default function CreditCustomers({ className }: CreditCustomersProps) {
  const { state } = useApp();

  const creditTransactions = useMemo(() => {
    return state.transactions
      .filter(tx => tx.transactionStatus === 'Kredit' || tx.transactionStatus === 'Tempo')
      .map(tx => {
        const customer = state.customers.find(c => c.customerId === tx.customerId);
        const totalPaid = (tx.dpAmount || 0) + (tx.installments || []).reduce((sum, inst) => sum + inst.amount, 0);
        const isPaidOff = totalPaid >= tx.total;
        
        if (isPaidOff) {
            return null;
        }

        return {
          transaction: tx,
          customer: customer,
        };
      })
      .filter((item): item is { transaction: Transaction; customer: Customer | undefined } => item !== null)
      .sort((a, b) => new Date(b.transaction.createdAt).getTime() - new Date(a.transaction.createdAt).getTime());
  }, [state.transactions, state.customers]);

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
            <CardTitle>Konsumen Kredit Aktif</CardTitle>
            <CardDescription>Pelanggan dengan angsuran berjalan.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px]">
            {creditTransactions.length > 0 ? (
                 <div className="space-y-4">
                    {creditTransactions.map(({ transaction, customer }) => (
                        <div key={transaction.transactionId} className="flex items-center gap-4">
                             <Avatar className="h-10 w-10 border">
                                <AvatarFallback>{customer?.name.charAt(0) || '?'}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-medium text-sm truncate">{customer?.name || 'Walk-in'}</p>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Home className="h-3 w-3"/>
                                    {customer?.address || 'Alamat tidak diketahui'}
                                </p>
                            </div>
                            <Badge variant={
                                transaction.transactionStatus === 'Kredit' ? 'destructive' : 'accent'
                                }
                                className={cn(transaction.transactionStatus === 'Kredit' && 'bg-amber-600 hover:bg-amber-600/80')}
                            >
                                {transaction.transactionStatus}
                            </Badge>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                    <p>Tidak ada pelanggan kredit aktif.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
