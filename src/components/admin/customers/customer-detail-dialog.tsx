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
import { Mail, Phone, Home, CalendarDays, DollarSign, Receipt } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface CustomerDetailDialogProps {
  customer: Customer;
  unitTransactions: Transaction[];
  sparepartTransactions: Transaction[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
};

const AngsuranTable = ({ transaction }: { transaction: Transaction}) => {
    // This is a simulation, as we don't have real payment data
    const totalAmount = transaction.total;
    const installments = 12;
    const monthlyPayment = totalAmount / installments;
    const paymentHistory = Array.from({ length: 3 }, (_, i) => ({
        date: new Date(new Date(transaction.createdAt).setMonth(new Date(transaction.createdAt).getMonth() + i + 1)).toISOString(),
        amount: monthlyPayment,
        remaining: totalAmount - (monthlyPayment * (i + 1)),
    }));

    return (
        <div className="mt-4">
            <h5 className="font-semibold text-sm mb-2">Riwayat Pembayaran Angsuran (Simulasi)</h5>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tanggal Bayar</TableHead>
                        <TableHead className="text-right">Jumlah</TableHead>
                        <TableHead className="text-right">Sisa Angsuran</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {paymentHistory.map((payment, index) => (
                        <TableRow key={index}>
                            <TableCell>{formatDate(payment.date).split('pukul')[0]}</TableCell>
                            <TableCell className="text-right">{formatCurrency(payment.amount)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(payment.remaining)}</TableCell>
                        </TableRow>
                    ))}
                     <TableRow className="font-bold bg-muted/50">
                        <TableCell colSpan={2}>Sisa Pokok Hutang</TableCell>
                        <TableCell className="text-right">{formatCurrency(paymentHistory[paymentHistory.length - 1].remaining)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    )
}

const TransactionAccordion = ({ transactions }: { transactions: Transaction[] }) => {
    if (transactions.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
                <p className="text-muted-foreground">Tidak ada riwayat transaksi.</p>
            </div>
        );
    }
    return (
         <Accordion type="single" collapsible className="w-full space-y-2">
        {transactions.map(tx => (
          <AccordionItem value={tx.transactionId} key={tx.transactionId} className="border-b-0">
             <Card className="shadow-sm">
              <AccordionTrigger className="p-4 hover:no-underline text-left">
                <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4 items-center">
                    <div>
                      <p className="text-xs text-muted-foreground">Tanggal</p>
                      <p className="font-semibold">{formatDate(tx.createdAt).split('pukul')[0]}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Total</p>
                      <p className="font-semibold">{formatCurrency(tx.total)}</p>
                    </div>
                    {tx.transactionStatus && (
                         <div>
                            <p className="text-xs text-muted-foreground">Status</p>
                            <Badge variant={
                            tx.transactionStatus === 'Kredit' ? 'destructive' : 
                            tx.transactionStatus === 'Tempo' ? 'accent' : 'secondary'
                            }
                            className={cn(tx.transactionStatus === 'Kredit' && 'bg-amber-600 hover:bg-amber-600/80')}
                            >
                            {tx.transactionStatus}
                            </Badge>
                        </div>
                    )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="px-4 pb-4">
                  <Separator className="mb-4" />
                  <div className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground">ID Transaksi: <span className="font-mono">{tx.transactionId}</span></p>
                        <p className="text-xs text-muted-foreground">Kasir: {tx.kasirName}</p>
                      </div>

                      {tx.items.map(item => (
                          <div key={item.productId} className="flex justify-between items-center bg-muted/50 p-2 rounded-md">
                              <div>
                                  <p className="font-medium">{item.name}</p>
                                  <p className="text-sm text-muted-foreground">{item.qty} pcs/unit</p>
                              </div>
                              <p className="font-medium">{formatCurrency(item.subtotal)}</p>
                          </div>
                      ))}
                      
                      <div className="space-y-1 pt-2 border-t">
                          <div className="flex justify-between text-sm">
                              <p>Subtotal</p>
                              <p>{formatCurrency(tx.subtotal)}</p>
                          </div>
                          {tx.discountAmount && tx.discountAmount > 0 ? (
                              <div className="flex justify-between text-sm text-destructive">
                                  <p>Diskon</p>
                                  <p>-{formatCurrency(tx.discountAmount)}</p>
                              </div>
                          ) : null}
                          <div className="flex justify-between text-base font-bold">
                              <p>Total</p>
                              <p>{formatCurrency(tx.total)}</p>
                          </div>
                      </div>
                      {(tx.transactionStatus === 'Kredit' || tx.transactionStatus === 'Tempo') && (
                          <AngsuranTable transaction={tx} />
                      )}
                  </div>
                </div>
              </AccordionContent>
             </Card>
          </AccordionItem>
        ))}
      </Accordion>
    )
}

export function CustomerDetailDialog({
  customer,
  unitTransactions,
  sparepartTransactions,
  isOpen,
  onOpenChange,
}: CustomerDetailDialogProps) {
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            Detail Pelanggan: {customer.name}
          </DialogTitle>
          <DialogDescription>
            Informasi lengkap dan riwayat transaksi untuk {customer.name}.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="summary" className="flex-1 flex flex-col overflow-y-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Ringkasan</TabsTrigger>
            <TabsTrigger value="unit">Transaksi Unit</TabsTrigger>
            <TabsTrigger value="sparepart">Transaksi Sparepart</TabsTrigger>
          </TabsList>
          
          <TabsContent value="summary" className="flex-1 overflow-y-auto pt-4">
             <Card>
                <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center text-center flex-col">
                        <Avatar className="h-24 w-24 mb-4 text-3xl">
                            <AvatarFallback>{customer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <h3 className="font-headline text-xl font-bold">{customer.name}</h3>
                        <p className="text-sm text-muted-foreground">ID: {customer.customerId}</p>
                    </div>
                     <div className="space-y-4">
                        <h4 className="font-semibold">Informasi Kontak</h4>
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
                        <Separator/>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                             <div className="flex items-start gap-2">
                                <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5"/>
                                <div>
                                    <p className="font-semibold">Bergabung</p>
                                    <span>{new Date(customer.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long'})}</span>
                                </div>
                            </div>
                             <div className="flex items-start gap-2">
                                <Receipt className="h-4 w-4 text-muted-foreground mt-0.5"/>
                                <div>
                                    <p className="font-semibold">Total Transaksi</p>
                                    <span>{customer.totalTransactions.toLocaleString('id-ID')}</span>
                                </div>
                            </div>
                             <div className="flex items-start gap-2 col-span-2">
                                <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5"/>
                                <div>
                                    <p className="font-semibold">Total Belanja</p>
                                    <span>{formatCurrency(customer.totalSpent)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
             </Card>
          </TabsContent>

          <TabsContent value="unit" className="flex-1 overflow-y-auto">
             <ScrollArea className="h-full pr-4">
                <TransactionAccordion transactions={unitTransactions} />
            </ScrollArea>
          </TabsContent>

          <TabsContent value="sparepart" className="flex-1 overflow-y-auto">
             <ScrollArea className="h-full pr-4">
                <TransactionAccordion transactions={sparepartTransactions} />
            </ScrollArea>
          </TabsContent>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
