'use client';
import { useState, useMemo, useEffect } from 'react';
import PageHeader from '@/components/admin/page-header';
import PosSystem from '@/components/kasir/pos-system';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, Wrench, ArrowLeft, Banknote, FileDown, PlusCircle, Trash2, Edit } from 'lucide-react';
import type { Customer, Transaction, Installment } from '@/lib/types';
import { useApp } from '@/components/app-provider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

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

const CreditTransactionsTable = ({ transactions, customers }: { transactions: Transaction[], customers: Customer[] }) => {
  const { dispatch } = useApp();
  const { toast } = useToast();
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);

  const [installmentAmount, setInstallmentAmount] = useState<number>(0);
  const [installmentNotes, setInstallmentNotes] = useState('');
  const [installmentDate, setInstallmentDate] = useState('');

  const handleOpenAddModal = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (transaction: Transaction, installment: Installment) => {
    setSelectedTransaction(transaction);
    setSelectedInstallment(installment);
    setInstallmentAmount(installment.amount);
    setInstallmentNotes(installment.notes || '');
    setInstallmentDate(new Date(installment.date).toISOString().slice(0, 10));
    setIsEditModalOpen(true);
  };
  
  const handleOpenDeleteAlert = (transaction: Transaction, installment: Installment) => {
    setSelectedTransaction(transaction);
    setSelectedInstallment(installment);
    setIsDeleteAlertOpen(true);
  };

  const handleCloseModals = () => {
    setIsAddModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteAlertOpen(false);
    setSelectedTransaction(null);
    setSelectedInstallment(null);
    setInstallmentAmount(0);
    setInstallmentNotes('');
    setInstallmentDate('');
  };
  
  const handleAddInstallment = () => {
    if (!selectedTransaction || installmentAmount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Input Tidak Valid',
        description: 'Jumlah angsuran harus lebih dari nol.',
      });
      return;
    }

    dispatch({
      type: 'ADD_INSTALLMENT',
      payload: {
        transactionId: selectedTransaction.transactionId,
        amount: installmentAmount,
        notes: installmentNotes,
      },
    });

    toast({
      title: 'Angsuran Ditambahkan',
      description: `Pembayaran sebesar ${formatCurrency(installmentAmount)} berhasil dicatat.`,
    });
    
    handleCloseModals();
  };

  const handleEditInstallment = () => {
    if (!selectedTransaction || !selectedInstallment || installmentAmount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Input Tidak Valid',
        description: 'Pastikan semua data terisi dengan benar.',
      });
      return;
    }

    dispatch({
      type: 'EDIT_INSTALLMENT',
      payload: {
        transactionId: selectedTransaction.transactionId,
        installment: {
          ...selectedInstallment,
          amount: installmentAmount,
          notes: installmentNotes,
          date: new Date(installmentDate).toISOString(),
        }
      },
    });

    toast({
      title: 'Angsuran Diperbarui',
      description: `Pembayaran berhasil diperbarui.`,
    });
    
    handleCloseModals();
  };

  const handleDeleteInstallment = () => {
     if (!selectedTransaction || !selectedInstallment) return;

    dispatch({
      type: 'DELETE_INSTALLMENT',
      payload: {
        transactionId: selectedTransaction.transactionId,
        paymentId: selectedInstallment.paymentId,
      },
    });

    toast({
      variant: 'destructive',
      title: 'Angsuran Dihapus',
      description: `Pembayaran angsuran telah dihapus.`,
    });
    
    handleCloseModals();
  }

  const handleExportSingle = (tx: Transaction) => {
    const customer = customers.find(c => c.customerId === tx.customerId);
    const totalPaid = (tx.dpAmount || 0) + tx.installments.reduce((sum, inst) => sum + inst.amount, 0);
    const remainingDebt = tx.total - totalPaid;

    const wb = XLSX.utils.book_new();

    const invoiceHeader = [
        ["FAKTUR KREDIT"],
        ["maxxi pemalang"],
        ["Jl. Jend. Sudirman Timur No.123"],
        [],
        ["No Transaksi:", tx.transactionId],
        ["Tanggal:", formatDate(tx.createdAt)],
        ["Kasir:", tx.kasirName],
        ["Pelanggan:", `${tx.customerName} (${customer?.address || '-'})`],
    ];
    
    const itemsHeader = ["Nama Produk", "Qty", "Harga", "Subtotal", "Nomor Rangka", "Nomor Mesin"];
    const itemsData = tx.items.map(item => [
        item.name, item.qty, item.price, item.subtotal, item.nomorRangka || '', item.nomorMesin || '',
    ]);

    const summaryData = [
        [],
        ["", "", "Subtotal", tx.subtotal],
        ...(tx.discountAmount ? [["", "", "Diskon", -tx.discountAmount]] : []),
        ["", "", "Total Transaksi", tx.total],
        [],
        ["", "", "Uang Muka (DP)", -(tx.dpAmount || 0)],
        ["", "", "Total Angsuran", -tx.installments.reduce((sum, i) => sum + i.amount, 0)],
        ["", "", "Sisa Pokok", remainingDebt],
    ];

    const installmentsHeader = ["Riwayat Angsuran"];
    const installmentsCols = ["Tanggal Bayar", "Jumlah", "Catatan"];
    const installmentsData = tx.installments.map(i => [formatDate(i.date), i.amount, i.notes || '-']);

    const invoiceData = [
        ...invoiceHeader,
        [], ...itemsData, ...summaryData,
        [], installmentsHeader, installmentsCols, ...installmentsData,
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(invoiceData);
    
    ws['!cols'] = [ { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 25 }, { wch: 25 }];
    
    XLSX.utils.book_append_sheet(wb, ws, "Faktur Kredit");
    XLSX.writeFile(wb, `faktur_kredit_${tx.transactionId}.xlsx`);
  }

  const handleExportAll = () => {
    const dataToExport = transactions.map(tx => {
       const customer = customers.find(c => c.customerId === tx.customerId);
       const totalPaid = (tx.dpAmount || 0) + tx.installments.reduce((sum, inst) => sum + inst.amount, 0);
       const remainingDebt = tx.total - totalPaid;

       return {
        'ID Transaksi': tx.transactionId,
        'Tanggal': formatDate(tx.createdAt),
        'Pelanggan': tx.customerName || '-',
        'Alamat': customer?.address || '-',
        'Status': tx.transactionStatus,
        'Total Pinjaman': tx.total,
        'Uang Muka (DP)': tx.dpAmount || 0,
        'Total Dibayar': totalPaid,
        'Sisa Pokok': remainingDebt,
        'Kasir': tx.kasirName,
       }
    });
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi Kredit');
    XLSX.writeFile(workbook, `transaksi_kredit_semua_${new Date().toISOString().slice(0,10)}.xlsx`);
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
        <Button onClick={handleExportAll} variant="outline">
          <FileDown className="mr-2 h-4 w-4" />
          Ekspor Semua
        </Button>
      </div>
      <ScrollArea className="h-[calc(100vh-20rem)] mt-4 pr-4">
        <Accordion type="single" collapsible className="w-full space-y-2">
            {transactions.map((tx) => {
              const customer = customers.find(c => c.customerId === tx.customerId);
              const totalPaid = (tx.dpAmount || 0) + tx.installments.reduce((sum, inst) => sum + inst.amount, 0);
              const remainingDebt = tx.total - totalPaid;
              const isPaidOff = remainingDebt <= 0;

              return (
                 <AccordionItem value={tx.transactionId} key={tx.transactionId} className="border-b-0">
                    <Card className={cn("shadow-sm", isPaidOff && "bg-green-100 dark:bg-green-900/30")}>
                      <AccordionTrigger className="p-4 hover:no-underline text-left">
                        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                            <div>
                              <p className="text-xs text-muted-foreground">Pelanggan</p>
                              <p className="font-semibold">{tx.customerName || '-'}</p>
                            </div>
                             <div>
                                <p className="text-xs text-muted-foreground">Sisa Pokok</p>
                                <p className={cn("font-semibold", isPaidOff ? "text-green-600" : "text-destructive")}>{formatCurrency(remainingDebt)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Status</p>
                              <Badge variant={
                                isPaidOff ? 'default' :
                                tx.transactionStatus === 'Kredit' ? 'destructive' : 
                                tx.transactionStatus === 'Tempo' ? 'accent' : 'secondary'
                              }
                              className={cn(
                                tx.transactionStatus === 'Kredit' && 'bg-amber-600 hover:bg-amber-600/80',
                                isPaidOff && 'bg-green-600 hover:bg-green-600/80'
                                )}
                              >
                                {isPaidOff ? 'Lunas' : tx.transactionStatus}
                              </Badge>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Asal</p>
                                <p className="font-semibold">{customer?.address || 'Tidak diketahui'}</p>
                            </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="px-4 pb-4">
                          <Separator className="mb-4" />
                          <div className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">ID Transaksi: <span className="font-mono">{tx.transactionId}</span></p>
                                    <p className="text-xs text-muted-foreground">Tanggal: {formatDate(tx.createdAt)}</p>
                                    <p className="text-xs text-muted-foreground">Kasir: {tx.kasirName}</p>
                                </div>
                                <div className="space-y-2 text-right">
                                    <div className="flex justify-between"><span className="text-muted-foreground">Total Pinjaman:</span> <span className="font-medium">{formatCurrency(tx.total)}</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Uang Muka:</span> <span className="font-medium">{formatCurrency(tx.dpAmount || 0)}</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Total Angsuran:</span> <span className="font-medium text-green-600">{formatCurrency(tx.installments.reduce((sum, inst) => sum + inst.amount, 0))}</span></div>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2">Riwayat Angsuran</h4>
                                {tx.installments.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead>Catatan</TableHead>
                                                <TableHead className="text-right">Jumlah</TableHead>
                                                <TableHead className="text-right">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {tx.installments.map(inst => (
                                                <TableRow key={inst.paymentId}>
                                                    <TableCell>{formatDate(inst.date).split('pukul')[0]}</TableCell>
                                                    <TableCell>{inst.notes}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(inst.amount)}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEditModal(tx, inst)}>
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleOpenDeleteAlert(tx, inst)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-sm text-muted-foreground text-center p-4">Belum ada riwayat angsuran.</p>
                                )}
                                <div className='flex gap-2 w-full'>
                                {!isPaidOff && (
                                    <Button size="sm" className="mt-4 flex-1" onClick={() => handleOpenAddModal(tx)}>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Tambah Angsuran
                                    </Button>
                                )}
                                 <Button size="sm" variant="outline" className="mt-4 flex-1" onClick={() => handleExportSingle(tx)}>
                                    <FileDown className="mr-2 h-4 w-4" />
                                    Unduh Faktur
                                 </Button>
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
       <Dialog open={isAddModalOpen} onOpenChange={handleCloseModals}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pembayaran Angsuran</DialogTitle>
            <DialogDescription>
              Catat pembayaran angsuran untuk transaksi <span className="font-bold">{selectedTransaction?.transactionId}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah Pembayaran</Label>
              <Input
                id="amount"
                type="number"
                value={installmentAmount || ''}
                onChange={(e) => setInstallmentAmount(Number(e.target.value))}
                placeholder="cth. 500000"
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="notes">Catatan (Opsional)</Label>
              <Input
                id="notes"
                value={installmentNotes}
                onChange={(e) => setInstallmentNotes(e.target.value)}
                placeholder="cth. Pembayaran angsuran ke-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModals}>Batal</Button>
            <Button onClick={handleAddInstallment}>Simpan Pembayaran</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditModalOpen} onOpenChange={handleCloseModals}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pembayaran Angsuran</DialogTitle>
            <DialogDescription>
              Perbarui detail pembayaran untuk angsuran <span className="font-bold">{selectedInstallment?.paymentId}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
             <div className="space-y-2">
              <Label htmlFor="edit-date">Tanggal Pembayaran</Label>
              <Input
                id="edit-date"
                type="date"
                value={installmentDate}
                onChange={(e) => setInstallmentDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-amount">Jumlah Pembayaran</Label>
              <Input
                id="edit-amount"
                type="number"
                value={installmentAmount || ''}
                onChange={(e) => setInstallmentAmount(Number(e.target.value))}
                placeholder="cth. 500000"
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="edit-notes">Catatan (Opsional)</Label>
              <Input
                id="edit-notes"
                value={installmentNotes}
                onChange={(e) => setInstallmentNotes(e.target.value)}
                placeholder="cth. Pembayaran angsuran ke-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModals}>Batal</Button>
            <Button onClick={handleEditInstallment}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
       <AlertDialog open={isDeleteAlertOpen} onOpenChange={handleCloseModals}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
                Tindakan ini akan menghapus data pembayaran angsuran sebesar{' '}
                <span className="font-bold">{formatCurrency(selectedInstallment?.amount || 0)}</span> secara permanen.
                Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCloseModals}>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteInstallment} className="bg-destructive hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
            <CreditTransactionsTable transactions={creditTransactions} customers={state.customers} />
          </div>
        ) : (
          <PosSystem productCategory={view as 'unit' | 'sparepart'} />
        )}
    </>
  );
}

    