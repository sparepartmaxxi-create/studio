

'use client';

import PageHeader from '@/components/admin/page-header';
import { useApp } from '@/components/app-provider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Customer, Product, Transaction } from '@/lib/types';
import { useMemo, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileDown, FileText, Package, Wrench, Banknote } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import * as XLSX from 'xlsx';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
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


const getKabupaten = (address: string | undefined): string => {
    if (!address) return 'Tidak Diketahui';
    const parts = address.split(',');
    return parts.length > 1 ? parts[1].trim() : parts[0].trim();
}


const SparepartTransactionAccordion = ({ 
  transactions,
  customers
}: { 
  transactions: Transaction[];
  customers: Customer[];
}) => {

  if (transactions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada riwayat transaksi sparepart.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-20rem)] pr-4">
      <Accordion type="single" collapsible className="w-full space-y-2">
        {transactions.map(tx => {
          const customer = customers.find(c => c.customerId === tx.customerId);
          const kabupaten = getKabupaten(customer?.address);

          return (
            <AccordionItem value={tx.transactionId} key={tx.transactionId} className="border-b-0">
               <Card className="shadow-sm">
                <AccordionTrigger className="p-4 hover:no-underline text-left">
                  <div className="flex-1 grid grid-cols-3 gap-4 items-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Pelanggan</p>
                        <p className="font-semibold">{tx.customerName || 'Walk-in'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total</p>
                        <p className="font-semibold">{formatCurrency(tx.total)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Asal</p>
                        <p className="font-semibold">{kabupaten}</p>
                      </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="px-4 pb-4">
                    <Separator className="mb-4" />
                    <div className="space-y-4">
                        <div>
                          <p className="text-xs text-muted-foreground">ID Transaksi: <span className="font-mono">{tx.transactionId}</span></p>
                          <p className="text-xs text-muted-foreground">Tanggal: {formatDate(tx.createdAt)}</p>
                          <p className="text-xs text-muted-foreground">Kasir: {tx.kasirName}</p>
                        </div>

                        {tx.items.map(item => (
                            <div key={item.productId} className="flex justify-between items-center bg-muted/50 p-2 rounded-md">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">{item.qty.toLocaleString('id-ID')} pcs</p>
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
                    </div>
                  </div>
                </AccordionContent>
               </Card>
            </AccordionItem>
          )
        })}
      </Accordion>
    </ScrollArea>
  )
}


const UnitTransactionAccordion = ({ 
  transactions,
  customers
}: { 
  transactions: Transaction[];
  customers: Customer[];
}) => {

  if (transactions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada riwayat transaksi unit.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-20rem)] pr-4">
      <Accordion type="single" collapsible className="w-full space-y-2">
        {transactions.map(tx => {
          const customer = customers.find(c => c.customerId === tx.customerId);
          const kabupaten = getKabupaten(customer?.address);

          return (
            <AccordionItem value={tx.transactionId} key={tx.transactionId} className="border-b-0">
               <Card className="shadow-sm">
                <AccordionTrigger className="p-4 hover:no-underline text-left">
                  <div className="flex-1 grid grid-cols-3 gap-4 items-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Pelanggan</p>
                        <p className="font-semibold">{tx.customerName || '-'}</p>
                      </div>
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
                      <div>
                        <p className="text-xs text-muted-foreground">Asal</p>
                        <p className="font-semibold">{kabupaten}</p>
                      </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="px-4 pb-4">
                    <Separator className="mb-4" />
                    <div className="space-y-4">
                        <div>
                          <p className="text-xs text-muted-foreground">ID Transaksi: <span className="font-mono">{tx.transactionId}</span></p>
                          <p className="text-xs text-muted-foreground">Tanggal: {formatDate(tx.createdAt)}</p>
                          <p className="text-xs text-muted-foreground">Kasir: {tx.kasirName}</p>
                        </div>

                        {tx.items.map(item => (
                            <div key={item.productId} className="flex justify-between items-center bg-muted/50 p-2 rounded-md">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">{item.qty.toLocaleString('id-ID')} unit</p>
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
                    </div>
                  </div>
                </AccordionContent>
               </Card>
            </AccordionItem>
          )
        })}
      </Accordion>
    </ScrollArea>
  )
}

const IncomingGoodsTable = ({ products }: { products: Product[] }) => {
  const sortedProducts = useMemo(() => {
    return [...products].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [products]);

  if (sortedProducts.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada riwayat barang masuk.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-20rem)]">
       <div className="rounded-lg border shadow-sm">
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Tanggal Ditambahkan</TableHead>
                    <TableHead>Nama Produk</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-center">Stok Awal</TableHead>
                    <TableHead className="text-right">Harga Beli</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {sortedProducts.map((product) => (
                    <TableRow key={product.productId}>
                    <TableCell>{formatDate(product.createdAt)}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell className="text-center">{product.stock.toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-right">{formatCurrency(product.priceBuy)}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
       </div>
    </ScrollArea>
  );
};

const CreditInstallmentReport = ({ transactions }: { transactions: Transaction[] }) => {
    const creditTransactions = useMemo(() => {
        return transactions.filter(tx => tx.transactionStatus === 'Kredit');
    }, [transactions]);

    const monthlyReport = useMemo(() => {
        const report: { [month: string]: { count: number, totalLoan: number } } = {};
        
        creditTransactions.forEach(tx => {
            const month = new Date(tx.createdAt).toLocaleString('id-ID', { year: 'numeric', month: 'long' });
            if (!report[month]) {
                report[month] = { count: 0, totalLoan: 0 };
            }
            report[month].count += 1;
            report[month].totalLoan += tx.total;
        });

        return Object.entries(report).map(([month, data]) => ({
            month,
            ...data,
            // This is a simulation, as we don't track actual payments
            simulatedRevenue: data.totalLoan * 0.3 
        })).sort((a,b) => new Date(b.month).getTime() - new Date(a.month).getTime());
    }, [creditTransactions]);

    if (monthlyReport.length === 0) {
        return (
          <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
            <p className="text-muted-foreground">Tidak ada transaksi kredit yang ditemukan.</p>
          </div>
        );
    }
    
    return (
        <ScrollArea className="h-[calc(100vh-20rem)]">
            <div className="rounded-lg border shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Bulan</TableHead>
                            <TableHead className="text-center">Jumlah Transaksi</TableHead>
                            <TableHead className="text-right">Total Pokok Pinjaman</TableHead>
                            <TableHead className="text-right">Estimasi Uang Masuk</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {monthlyReport.map((row) => (
                            <TableRow key={row.month}>
                                <TableCell className="font-medium">{row.month}</TableCell>
                                <TableCell className="text-center">{row.count.toLocaleString('id-ID')}</TableCell>
                                <TableCell className="text-right">{formatCurrency(row.totalLoan)}</TableCell>
                                <TableCell className="text-right">
                                    {formatCurrency(row.simulatedRevenue)}
                                    <p className="text-xs text-muted-foreground">Simulasi</p>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </ScrollArea>
    )
}


export default function ReportsPage() {
  const { state } = useApp();
  const [view, setView] = useState<'selection' | 'sparepart' | 'unit' | 'incoming' | 'credit'>('selection');

  const sparepartTransactions = useMemo(() => {
    return state.transactions.filter(tx => 
        tx.items.some(item => {
            const product = state.products.find(p => p.productId === item.productId);
            return product?.category === 'Sparepart';
        })
    ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.transactions, state.products]);

  const unitTransactions = useMemo(() => {
    return state.transactions.filter(tx => 
        tx.items.some(item => {
            const product = state.products.find(p => p.productId === item.productId);
            return product?.category === 'Unit';
        })
    ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.transactions, state.products]);

  const handleExport = () => {
    let data;
    let filename: string;
    let sheetName: string;

    switch(view) {
        case 'sparepart':
            data = sparepartTransactions.flatMap(tx => tx.items.map(item => ({
                'ID Transaksi': tx.transactionId,
                'Tanggal': formatDate(tx.createdAt),
                'Kasir': tx.kasirName,
                'Pelanggan': tx.customerName || '-',
                'Nama Produk': item.name,
                'Jumlah': item.qty,
                'Harga Satuan': item.price,
                'Subtotal': item.subtotal
            })));
            filename = `laporan_transaksi_sparepart_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Transaksi Sparepart';
            break;
        case 'unit':
            data = unitTransactions.map(tx => ({
                'ID Transaksi': tx.transactionId,
                'Tanggal': formatDate(tx.createdAt),
                'Kasir': tx.kasirName,
                'Pelanggan': tx.customerName || '-',
                'Status': tx.transactionStatus,
                'Items': tx.items.map(i => `${i.name} (x${i.qty})`).join(', '),
                'Total': tx.total
            }));
            filename = `laporan_transaksi_unit_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Transaksi Unit';
            break;
        case 'incoming':
            data = state.products
                .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map(p => ({
                    'Tanggal Masuk': formatDate(p.createdAt),
                    'Nama Produk': p.name,
                    'Kategori': p.category,
                    'Stok Awal': p.stock,
                    'Harga Beli': p.priceBuy,
                    'Lokasi': p.shelfLocation
                }));
            filename = `laporan_barang_masuk_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Barang Masuk';
            break;
        case 'credit':
            const creditTxs = state.transactions.filter(tx => tx.transactionStatus === 'Kredit');
            const monthlyReport = creditTxs.reduce((acc, tx) => {
                const month = new Date(tx.createdAt).toLocaleString('id-ID', { year: 'numeric', month: 'long' });
                if (!acc[month]) {
                    acc[month] = { count: 0, totalLoan: 0 };
                }
                acc[month].count += 1;
                acc[month].totalLoan += tx.total;
                return acc;
            }, {} as { [month: string]: { count: number, totalLoan: number } });

            data = Object.entries(monthlyReport).map(([month, d]) => ({
                'Bulan': month,
                'Jumlah Transaksi Kredit': d.count,
                'Total Pokok Pinjaman': d.totalLoan
            }));
            filename = `laporan_angsuran_kredit_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Laporan Angsuran Kredit';
            break;
        default:
            return;
    }

    if (data && data.length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      XLSX.writeFile(workbook, filename);
    }
  };

  const getTitle = () => {
    switch (view) {
        case 'sparepart': return 'Laporan Transaksi Sparepart';
        case 'unit': return 'Laporan Transaksi Unit';
        case 'incoming': return 'Laporan Barang Masuk';
        case 'credit': return 'Laporan Angsuran Kredit';
        default: return 'Laporan';
    }
  }

  const getDescription = () => {
    switch (view) {
        case 'sparepart': return 'Analisis dan tinjau data transaksi sparepart.';
        case 'unit': return 'Analisis dan tinjau data transaksi unit.';
        case 'incoming': return 'Tinjau riwayat semua barang yang masuk ke inventaris.';
        case 'credit': return 'Analisis transaksi penjualan unit secara kredit.';
        default: return 'Pilih jenis laporan untuk dianalisis dan ditinjau.';
    }
  }

  if (view === 'selection') {
    return (
        <>
            <PageHeader
              title={getTitle()}
              description={getDescription()}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('sparepart')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Wrench className="h-12 w-12 text-accent" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Sparepart</CardTitle>
                            <CardDescription>Lihat riwayat penjualan suku cadang.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('unit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Package className="h-12 w-12 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Unit</CardTitle>
                            <CardDescription>Lihat riwayat penjualan unit kendaraan.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('incoming')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <FileText className="h-12 w-12 text-muted-foreground" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Barang Masuk</CardTitle>
                            <CardDescription>Lihat riwayat semua produk yang masuk.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                 <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('credit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Banknote className="h-12 w-12 text-destructive" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Angsuran Kredit</CardTitle>
                            <CardDescription>Lihat laporan penjualan unit secara kredit.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </div>
        </>
    )
  }

  return (
    <>
      <PageHeader
        title={getTitle()}
        description={getDescription()}
      >
        <Button variant="outline" onClick={() => setView('selection')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Laporan
        </Button>
        <Button onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Unduh Laporan
        </Button>
      </PageHeader>
      
      <div className="mt-4">
        {view === 'sparepart' && <SparepartTransactionAccordion transactions={sparepartTransactions} customers={state.customers} />}
        {view === 'unit' && <UnitTransactionAccordion transactions={unitTransactions} customers={state.customers} />}
        {view === 'incoming' && <IncomingGoodsTable products={state.products} />}
        {view === 'credit' && <CreditInstallmentReport transactions={unitTransactions} />}
      </div>
    </>
  );
}
