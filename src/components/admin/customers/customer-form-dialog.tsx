'use client';
import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Customer } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { jawaTengahData } from '@/lib/jawa-tengah-data';

const customerFormSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().email('Format email tidak valid.'),
  phone: z.string().min(10, 'Nomor telepon minimal 10 digit.'),
  address: z.string().min(10, 'Alamat minimal 10 karakter.'),
});

type CustomerFormValues = z.infer<typeof customerFormSchema>;

interface CustomerFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  customer: Customer | null;
  onSave: (data: CustomerFormValues) => void;
}

export function CustomerFormDialog({
  isOpen,
  onOpenChange,
  customer,
  onSave,
}: CustomerFormDialogProps) {
  const [inputType, setInputType] = useState<'manual' | 'dropdown'>('manual');
  const [selectedKabupaten, setSelectedKabupaten] = useState<string | null>(null);
  const [selectedKecamatan, setSelectedKecamatan] = useState<string | null>(null);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
    },
  });

  const { control, watch, setValue, reset } = form;
  const kabupatenValue = watch('kabupaten');
  const kecamatanValue = watch('kecamatan');
  const desaValue = watch('desa');

  useEffect(() => {
    if (isOpen && customer) {
      reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
      });
      setInputType('manual');
    } else if (isOpen) {
      reset({
        name: '',
        email: '',
        phone: '',
        address: '',
      });
      setInputType('manual');
    }
  }, [isOpen, customer, reset]);

  useEffect(() => {
    setSelectedKabupaten(kabupatenValue || null);
    setSelectedKecamatan(null); 
    setValue('kecamatan', '');
    setValue('desa', '');
  }, [kabupatenValue, setValue]);

  useEffect(() => {
    setSelectedKecamatan(kecamatanValue || null);
    setValue('desa', '');
  }, [kecamatanValue, setValue]);

   useEffect(() => {
    if (inputType === 'dropdown' && desaValue && kecamatanValue && kabupatenValue) {
      const fullAddress = `${desaValue}, ${kecamatanValue}, ${kabupatenValue}`;
      setValue('address', fullAddress, { shouldValidate: true });
    }
  }, [desaValue, kecamatanValue, kabupatenValue, inputType, setValue]);

  const onSubmit = (data: any) => {
    const finalData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address
    };
    onSave(finalData);
  };
  
  const kecamatanOptions = selectedKabupaten
    ? jawaTengahData.find(k => k.name === selectedKabupaten)?.districts || []
    : [];

  const desaOptions = selectedKecamatan
    ? kecamatanOptions.find(k => k.name === selectedKecamatan)?.villages || []
    : [];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-headline">
            {customer ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru'}
          </DialogTitle>
          <DialogDescription>
            {customer
              ? `Perbarui detail untuk ${customer.name}.`
              : 'Isi formulir di bawah ini untuk membuat pelanggan baru.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
            <FormField
              control={control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Lengkap</FormLabel>
                  <FormControl>
                    <Input placeholder="cth. Budi Setiawan" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                        <Input
                        type="email"
                        placeholder="cth. budi@example.com"
                        {...field}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={control}
                name="phone"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nomor Telepon</FormLabel>
                    <FormControl>
                        <Input placeholder="cth. 081234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <FormItem>
              <FormLabel>Alamat</FormLabel>
               <FormControl>
                  <RadioGroup
                    value={inputType}
                    onValueChange={(value: 'manual' | 'dropdown') => setInputType(value)}
                    className="flex space-x-4"
                  >
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="manual" id="manual" />
                      </FormControl>
                      <FormLabel htmlFor="manual" className="font-normal">Input Manual</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="dropdown" id="dropdown" />
                      </FormControl>
                      <FormLabel htmlFor="dropdown" className="font-normal">Pilih Lokasi (Jawa Tengah)</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
            </FormItem>


            {inputType === 'manual' ? (
                 <FormField
                    control={control}
                    name="address"
                    render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <Textarea
                            placeholder="cth. Jl. Jend. Sudirman No. 1, Pemalang"
                            className="resize-none"
                            {...field}
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Controller
                        name="kabupaten"
                        control={control}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Kabupaten</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Pilih Kabupaten" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {jawaTengahData.map(kab => <SelectItem key={kab.name} value={kab.name}>{kab.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                     <Controller
                        name="kecamatan"
                        control={control}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Kecamatan</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedKabupaten}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Pilih Kecamatan" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {kecamatanOptions.map(kec => <SelectItem key={kec.name} value={kec.name}>{kec.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                    <Controller
                        name="desa"
                        control={control}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Desa/Kelurahan</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedKecamatan}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Pilih Desa" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {desaOptions.map(desa => <SelectItem key={desa} value={desa}>{desa}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="address"
                        render={({ field }) => (
                            <FormItem className="md:col-span-3">
                            <FormLabel>Hasil Alamat</FormLabel>
                            <FormControl>
                                <Input readOnly {...field} className="bg-muted"/>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
            )}
             <DialogFooter className="pt-4 sticky bottom-0 bg-background py-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
