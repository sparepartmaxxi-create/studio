'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { customerColumns } from '@/components/admin/customers/columns';
import { CustomerDataTable } from '@/components/admin/customers/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function CustomersPage() {
  const { state } = useApp();

  return (
    <>
      <PageHeader
        title="Manajemen Pelanggan"
        description="Tambah, edit, dan kelola semua pelanggan Anda."
      >
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Pelanggan
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm">
        <CustomerDataTable columns={customerColumns} data={state.customers} />
      </div>
    </>
  );
}
