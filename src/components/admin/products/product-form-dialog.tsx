'use client';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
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
import type { Product } from '@/lib/types';
import { useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const productFormSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter.'),
  category: z.enum(['Unit', 'Sparepart']),
  priceBuy: z.coerce.number().min(0, 'Harga beli tidak boleh negatif.'),
  priceSell: z.coerce.number().min(1, 'Harga jual harus lebih dari 0.'),
  stock: z.coerce.number().min(0, 'Stok tidak boleh negatif.'),
  shelfLocation: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().url('URL gambar tidak valid.').optional().or(z.literal('')),
  barcode: z.string().optional(),
  nomorRangka: z.string().optional(),
  nomorMesin: z.string().optional(),
  tahunProduksi: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: Product | null;
  onSave: (data: Omit<Product, 'productId' | 'createdAt'>) => void;
  defaultCategory: 'Unit' | 'Sparepart';
}

export function ProductFormDialog({
  isOpen,
  onOpenChange,
  product,
  onSave,
  defaultCategory,
}: ProductFormDialogProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      barcode: '',
      category: defaultCategory,
      priceBuy: 0,
      priceSell: 0,
      stock: 0,
      shelfLocation: '',
      description: '',
      imageUrl: '',
      nomorRangka: '',
      nomorMesin: '',
      tahunProduksi: '',
    },
  });

  const category = form.watch('category');

  useEffect(() => {
    if (isOpen) {
        if (product) {
            form.reset({
                name: product.name,
                category: product.category === 'Unit' ? 'Unit' : 'Sparepart',
                priceBuy: product.priceBuy,
                priceSell: product.priceSell,
                stock: product.stock,
                shelfLocation: product.shelfLocation,
                description: product.description,
                imageUrl: product.imageUrl,
                barcode: product.barcode,
                nomorRangka: product.nomorRangka,
                nomorMesin: product.nomorMesin,
                tahunProduksi: product.tahunProduksi,
            });
        } else {
            form.reset({
                name: '',
                category: defaultCategory,
                priceBuy: 0,
                priceSell: 0,
                stock: 0,
                shelfLocation: '',
                description: '',
                imageUrl: '',
                barcode: '',
                nomorRangka: '',
                nomorMesin: '',
                tahunProduksi: '',
            });
        }
    }
  }, [isOpen, product, form, defaultCategory]);

  const onSubmit = (data: ProductFormValues) => {
    const finalData = {
        ...data,
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${data.name || 'product'}/400/400`
    };
    onSave(finalData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">
            {product ? 'Edit Produk' : 'Tambah Produk Baru'}
          </DialogTitle>
          <DialogDescription>
            {product ? `Perbarui detail untuk ${product.name}.` : 'Isi formulir di bawah ini.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>{category === 'Unit' ? 'Nama Unit' : 'Nama Produk'}</FormLabel>
                        <FormControl>
                            <Input placeholder={category === 'Unit' ? "cth. Honda Beat" : "cth. Oli MPX"} {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Kategori</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value} disabled>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih kategori produk" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Unit">Unit</SelectItem>
                                <SelectItem value="Sparepart">Sparepart</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                {category === 'Unit' && (
                  <>
                    <FormField
                      control={form.control}
                      name="nomorRangka"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Nomor Rangka</FormLabel>
                          <FormControl>
                              <Input placeholder="cth. MH1ABC..." {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="nomorMesin"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Nomor Mesin</FormLabel>
                          <FormControl>
                              <Input placeholder="cth. ABC1E..." {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tahunProduksi"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Tahun Produksi</FormLabel>
                          <FormControl>
                              <Input type="number" placeholder="cth. 2023" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                  </>
                )}

                {category === 'Sparepart' && (
                   <FormField
                      control={form.control}
                      name="barcode"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Barcode/SKU</FormLabel>
                          <FormControl>
                              <Input placeholder="cth. 111222333444" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                )}
                
                <FormField
                    control={form.control}
                    name="priceSell"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Harga Jual</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="cth. 18500000" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="priceBuy"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Harga Beli</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="cth. 17000000" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="stock"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Jumlah Stok</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="cth. 15" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="shelfLocation"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Lokasi</FormLabel>
                        <FormControl>
                            <Input placeholder="cth. Showroom atau Rak-A1" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>URL Gambar</FormLabel>
                        <FormControl>
                            <Input placeholder="https://..." {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="md:col-span-2">
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Deskripsi</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Deskripsi singkat produk..." className="resize-none" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </div>
             <DialogFooter className="pt-4 sticky bottom-0 bg-background py-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan Produk</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
