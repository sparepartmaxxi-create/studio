'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { userColumns } from '@/components/admin/users/columns';
import { UserDataTable } from '@/components/admin/users/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function UsersPage() {
  const { state } = useApp();

  return (
    <>
      <PageHeader
        title="Manajemen Pengguna"
        description="Tambah, edit, dan kelola semua pengguna kasir Anda."
      >
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Pengguna
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm">
        <UserDataTable columns={userColumns} data={state.users} />
      </div>
    </>
  );
}
