'use client';
import { useState, useMemo } from 'react';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { getCustomerColumns } from '@/components/admin/customers/columns';
import { CustomerDataTable } from '@/components/admin/customers/data-table';
import { Button } from '@/components/ui/button';
import { FileDown, PlusCircle } from 'lucide-react';
import type { Customer, Transaction } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { CustomerFormDialog } from '@/components/admin/customers/customer-form-dialog';
import * as XLSX from 'xlsx';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CustomerDetailDialog } from '@/components/admin/customers/customer-detail-dialog';

export default function CustomersPage() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const { unitTransactions, sparepartTransactions } = useMemo(() => {
    if (!selectedCustomer) {
      return { unitTransactions: [], sparepartTransactions: [] };
    }
    const customerTransactions = state.transactions.filter(
      (tx) => tx.customerId === selectedCustomer.customerId
    );

    const unitTx: Transaction[] = [];
    const sparepartTx: Transaction[] = [];

    customerTransactions.forEach((tx) => {
      const isUnitTx = tx.items.some(item => {
        const product = state.products.find(p => p.productId === item.productId);
        return product?.category === 'Unit';
      });
      if (isUnitTx) {
        unitTx.push(tx);
      } else {
        sparepartTx.push(tx);
      }
    });

    return { 
      unitTransactions: unitTx.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), 
      sparepartTransactions: sparepartTx.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    };
  }, [selectedCustomer, state.transactions, state.products]);


  const handleOpenForm = (customer: Customer | null = null) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailOpen(true);
  };

  const handleOpenDeleteAlert = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDeleteAlertOpen(true);
  };

  const handleSaveCustomer = (customerData: Omit<Customer, 'customerId' | 'createdAt' | 'totalTransactions' | 'totalSpent'>) => {
    if (selectedCustomer) {
      // Update
      const updatedCustomer: Customer = {
        ...selectedCustomer,
        ...customerData,
      };
      dispatch({ type: 'UPDATE_CUSTOMER', payload: updatedCustomer });
      toast({ title: 'Pelanggan Diperbarui', description: `Data untuk ${customerData.name} telah disimpan.` });
    } else {
      // Create
      const newCustomer: Customer = {
        ...customerData,
        customerId: `cust${Date.now()}`,
        createdAt: new Date().toISOString(),
        totalTransactions: 0,
        totalSpent: 0,
      };
      dispatch({ type: 'ADD_CUSTOMER', payload: newCustomer });
      toast({ title: 'Pelanggan Ditambahkan', description: `${customerData.name} telah ditambahkan ke daftar.` });
    }
    setIsFormOpen(false);
    setSelectedCustomer(null);
  };

  const handleDeleteCustomer = () => {
    if (selectedCustomer) {
      dispatch({ type: 'DELETE_CUSTOMER', payload: selectedCustomer.customerId });
      toast({
        variant: 'destructive',
        title: 'Pelanggan Dihapus',
        description: `Pelanggan ${selectedCustomer.name} telah dihapus.`,
      });
      setIsDeleteAlertOpen(false);
      setSelectedCustomer(null);
    }
  };

  const handleExportData = () => {
    const dataToExport = state.customers.map(c => ({
      'ID Pelanggan': c.customerId,
      'Nama': c.name,
      'Email': c.email,
      'Telepon': c.phone,
      'Alamat': c.address,
      'Total Transaksi': c.totalTransactions,
      'Total Belanja': c.totalSpent,
      'Tanggal Bergabung': new Date(c.createdAt).toLocaleString('id-ID'),
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar Pelanggan');
    XLSX.writeFile(workbook, `pelanggan_${new Date().toISOString().slice(0,10)}.xlsx`);
  };
  
  const customerColumns = getCustomerColumns({ 
    onViewDetails: handleViewDetails,
    onEdit: handleOpenForm, 
    onDelete: handleOpenDeleteAlert 
  });

  return (
    <>
      <PageHeader
        title="Manajemen Pelanggan"
        description="Tambah, edit, dan kelola semua pelanggan Anda."
      >
        <Button variant="outline" onClick={handleExportData}>
          <FileDown className="mr-2 h-4 w-4" />
          Ekspor
        </Button>
        <Button onClick={() => handleOpenForm()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Pelanggan
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm mt-4">
        <CustomerDataTable columns={customerColumns} data={state.customers} />
      </div>

      {selectedCustomer && (
        <CustomerDetailDialog
          customer={selectedCustomer}
          unitTransactions={unitTransactions}
          sparepartTransactions={sparepartTransactions}
          isOpen={isDetailOpen}
          onOpenChange={setIsDetailOpen}
        />
      )}

      <CustomerFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        customer={selectedCustomer}
        onSave={handleSaveCustomer}
      />

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus pelanggan
              bernama <span className="font-bold">{selectedCustomer?.name}</span> secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedCustomer(null)}>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCustomer} className="bg-destructive hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
