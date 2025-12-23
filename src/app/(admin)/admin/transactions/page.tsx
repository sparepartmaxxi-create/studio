'use client';
import { useState, useMemo } from 'react';
import PageHeader from '@/components/admin/page-header';
import PosSystem from '@/components/kasir/pos-system';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, Wrench, ArrowLeft, Banknote } from 'lucide-react';
import type { Product, Transaction } from '@/lib/types';
import { useApp } from '@/components/app-provider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { FileDown } from 'lucide-react';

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

const CreditTransactionsTable = ({ transactions }: { transactions: Transaction[] }) => {

   const handleExport = () => {
    const dataToExport = transactions.map(tx => ({
        'ID Transaksi': tx.transactionId,
        'Tanggal': formatDate(tx.createdAt),
        'Pelanggan': tx.customerName || '-',
        'Status': tx.transactionStatus,
        'Total Pinjaman': tx.total,
        'Uang Muka (DP)': tx.dpAmount || 0,
        'Sisa Pokok': tx.total - (tx.dpAmount || 0),
        'Kasir': tx.kasirName
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi Kredit');
    XLSX.writeFile(workbook, `transaksi_kredit_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  if (transactions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada transaksi kredit atau tempo.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={handleExport} variant="outline">
          <FileDown className="mr-2 h-4 w-4" />
          Ekspor Data
        </Button>
      </div>
      <ScrollArea className="h-[calc(100vh-20rem)] mt-4">
        <div className="rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total Pinjaman</TableHead>
                <TableHead className="text-right">Uang Muka</TableHead>
                <TableHead className="text-right">Sisa Pokok</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.transactionId}>
                  <TableCell>
                    <p className="font-medium">{new Date(tx.createdAt).toLocaleDateString('id-ID', {day: '2-digit', month: 'short', year: 'numeric'})}</p>
                    <p className="text-xs text-muted-foreground">{tx.transactionId}</p>
                  </TableCell>
                  <TableCell>{tx.customerName || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={
                      tx.transactionStatus === 'Kredit' ? 'destructive' : 
                      tx.transactionStatus === 'Tempo' ? 'accent' : 'secondary'
                    }
                    className={cn(tx.transactionStatus === 'Kredit' && 'bg-amber-600 hover:bg-amber-600/80')}
                    >
                      {tx.transactionStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(tx.total)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(tx.dpAmount || 0)}</TableCell>
                  <TableCell className="text-right font-bold">{formatCurrency(tx.total - (tx.dpAmount || 0))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ScrollArea>
    </>
  );
}


export default function AdminTransactionsPage() {
  const [view, setView] = useState<'selection' | 'unit' | 'sparepart' | 'kredit'>('selection');
  const { state } = useApp();

  const creditTransactions = useMemo(() => {
    return state.transactions.filter(tx => tx.transactionStatus === 'Kredit' || tx.transactionStatus === 'Tempo')
      .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.transactions]);

  const pageTitle = 
    view === 'unit' ? "Transaksi Unit" : 
    view === 'sparepart' ? "Transaksi Sparepart" : 
    view === 'kredit' ? "Manajemen Transaksi Kredit" : 
    "Pilih Kategori Transaksi";
  
  const pageDescription = 
    view === 'unit' ? "Buat transaksi baru untuk produk unit." : 
    view === 'sparepart' ? "Buat transaksi baru untuk produk sparepart." : 
    view === 'kredit' ? "Lihat dan kelola semua transaksi kredit & tempo." :
    "Pilih kategori produk untuk memulai transaksi.";

  if (view === 'selection') {
    return (
        <>
            <PageHeader
              title={pageTitle}
              description={pageDescription}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('unit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Car className="h-12 w-12 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Unit</CardTitle>
                            <CardDescription>Mulai sesi kasir untuk penjualan unit kendaraan.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('sparepart')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Wrench className="h-12 w-12 text-accent" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Sparepart</CardTitle>
                            <CardDescription>Mulai sesi kasir untuk penjualan suku cadang.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('kredit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Banknote className="h-12 w-12 text-destructive" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Kredit</CardTitle>
                            <CardDescription>Lihat dan kelola semua transaksi kredit.</CardDescription>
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
            title={pageTitle}
            description={pageDescription}
        >
             <Button variant="outline" onClick={() => setView('selection')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali
            </Button>
        </PageHeader>
        {view === 'kredit' ? (
          <div className="mt-4">
            <CreditTransactionsTable transactions={creditTransactions} />
          </div>
        ) : (
          <PosSystem productCategory={view as 'unit' | 'sparepart'} />
        )}
    </>
  );
}
