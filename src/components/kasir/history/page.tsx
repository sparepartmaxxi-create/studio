'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function HistoryPage() {
  const { state } = useApp();
  const { currentUser, transactions } = state;

  const userTransactions = transactions.filter(
    (t) => t.kasirId === currentUser?.uid
  ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(amount)
  }

  return (
    <div className="container mx-auto">
      <PageHeader
        title="Riwayat Transaksi"
        description="Lihat semua transaksi yang telah Anda proses."
      />
      {userTransactions.length === 0 ? (
        <div className="flex items-center justify-center h-96 rounded-lg border-2 border-dashed border-muted-foreground/30">
          <p className="text-muted-foreground">Anda belum memiliki riwayat transaksi.</p>
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-12rem)]">
        <div className="space-y-4">
          {userTransactions.map((trx) => (
            <Card key={trx.transactionId}>
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-lg">
                            Transaksi #{trx.transactionId}
                        </CardTitle>
                        <CardDescription>
                            {new Date(trx.createdAt).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
                        </CardDescription>
                        {trx.customerName && (
                          <CardDescription className="pt-1 font-medium">
                            Pelanggan: {trx.customerName}
                          </CardDescription>
                        )}
                    </div>
                    <Badge variant={trx.paymentMethod === 'QRIS' ? 'accent' : 'secondary'}>{trx.paymentMethod}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {trx.items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span>{item.name} <span className="text-muted-foreground">x{item.qty.toLocaleString('id-ID')}</span></span>
                      <span>
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
                {(trx.discountAmount && trx.discountAmount > 0) && (
                    <>
                        <Separator className="my-2"/>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>{formatCurrency(trx.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-destructive">
                            <span >Diskon</span>
                            <span>-{formatCurrency(trx.discountAmount)}</span>
                        </div>
                    </>
                )}
              </CardContent>
              <Separator />
              <CardFooter className="pt-4 flex justify-between font-bold">
                <span>Total</span>
                <span>{formatCurrency(trx.total)}</span>
              </CardFooter>
            </Card>
          ))}
        </div>
        </ScrollArea>
      )}
    </div>
  );
}
