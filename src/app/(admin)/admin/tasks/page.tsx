
'use client';
import { useState } from 'react';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { getTaskColumns } from '@/components/admin/tasks/columns';
import { TaskDataTable } from '@/components/admin/tasks/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import type { Task, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function TasksPage() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  const handleOpenForm = () => {
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    // Reset form
    setTitle('');
    setDescription('');
    setAssignedTo('');
  };

  const handleSaveTask = () => {
    if (!title || !description || !assignedTo) {
      toast({
        variant: 'destructive',
        title: 'Form Tidak Lengkap',
        description: 'Harap isi semua kolom untuk membuat tugas baru.',
      });
      return;
    }
    
    const newTask: Task = {
      taskId: `task${Date.now()}`,
      title,
      description,
      assignedTo,
      status: 'Tertunda',
      createdAt: new Date().toISOString(),
    };
    
    dispatch({ type: 'ADD_TASK', payload: newTask });
    toast({
      title: 'Tugas Ditambahkan',
      description: `Tugas "${title}" telah diberikan.`,
    });
    
    handleCloseForm();
  };
  
  const handleDeleteTask = (taskId: string) => {
    const taskToDelete = state.tasks.find(t => t.taskId === taskId);
    if (taskToDelete) {
        dispatch({ type: 'DELETE_TASK', payload: taskId });
        toast({
            variant: 'destructive',
            title: 'Tugas Dihapus',
            description: `Tugas "${taskToDelete.title}" telah dihapus.`,
        });
    }
  };

  const handleStatusChange = (task: Task, newStatus: Task['status']) => {
    const updatedTask = { ...task, status: newStatus };
    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
     toast({
        title: 'Status Tugas Diperbarui',
        description: `Status untuk tugas "${task.title}" sekarang ${newStatus}.`,
    });
  };

  const taskColumns = getTaskColumns({
    users: state.users,
    onStatusChange: handleStatusChange,
    onDelete: handleDeleteTask
  });

  return (
    <>
      <PageHeader
        title="Manajemen Tugas"
        description="Berikan, lacak, dan kelola semua tugas untuk tim Anda."
      >
        <Button onClick={handleOpenForm}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Beri Tugas Baru
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm mt-4">
        <TaskDataTable columns={taskColumns} data={state.tasks} />
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-headline">Beri Tugas Baru</DialogTitle>
            <DialogDescription>
              Isi detail di bawah ini untuk memberikan tugas baru kepada pengguna.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Judul
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-3"
                placeholder="cth. Stok Opname Mingguan"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Deskripsi
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="col-span-3"
                placeholder="cth. Lakukan pengecekan stok untuk semua sparepart di Rak A."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="assignee" className="text-right">
                Untuk
              </Label>
              <Select onValueChange={setAssignedTo} value={assignedTo}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Pilih Pengguna" />
                </SelectTrigger>
                <SelectContent>
                  {state.users.map((user: User) => (
                    <SelectItem key={user.uid} value={user.uid}>
                      {user.name} ({user.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCloseForm}>
              Batal
            </Button>
            <Button type="button" onClick={handleSaveTask}>
              Simpan Tugas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
