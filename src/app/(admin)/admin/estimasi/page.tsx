'use client';

import { useState } from 'react';
import PageHeader from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { estimateAppCost, type CostEstimateOutput } from '@/ai/flows/cost-estimator';
import { Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function EstimasiPage() {
  const [description, setDescription] = useState('');
  const [estimation, setEstimation] = useState<CostEstimateOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleEstimate = async () => {
    if (!description) {
      toast({
        variant: 'destructive',
        title: 'Deskripsi Kosong',
        description: 'Harap masukkan deskripsi ide aplikasi Anda.',
      });
      return;
    }

    setIsLoading(true);
    setEstimation(null);

    try {
      const result = await estimateAppCost({ description });
      setEstimation(result);
    } catch (error) {
      console.error('Error estimating cost:', error);
      toast({
        variant: 'destructive',
        title: 'Terjadi Kesalahan',
        description: 'Tidak dapat menghasilkan estimasi. Silakan coba lagi.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  return (
    <>
      <PageHeader
        title="Estimasi Biaya Aplikasi"
        description="Gunakan AI untuk mendapatkan perkiraan biaya dan waktu pengembangan ide aplikasi Anda."
      />
      <div className="grid gap-8 mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Deskripsi Aplikasi</CardTitle>
            <CardDescription>
              Jelaskan ide aplikasi Anda secara detail. Sebutkan fitur-fitur utama yang Anda inginkan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Contoh: Saya ingin membuat aplikasi kasir untuk toko retail dengan fitur manajemen produk, transaksi, laporan penjualan, dan manajemen pelanggan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              disabled={isLoading}
            />
            <Button onClick={handleEstimate} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghitung...
                </>
              ) : (
                'Buat Estimasi'
              )}
            </Button>
          </CardContent>
        </Card>

        {estimation && (
          <Card>
            <CardHeader>
              <CardTitle>Hasil Estimasi</CardTitle>
              <CardDescription>
                Berikut adalah perkiraan kasar berdasarkan deskripsi yang Anda berikan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
                    <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Perkiraan Biaya</p>
                        <p className="text-2xl font-bold font-headline text-primary">
                            {formatCurrency(estimation.estimatedCost.min)} - {formatCurrency(estimation.estimatedCost.max)}
                        </p>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Perkiraan Waktu</p>
                        <p className="text-2xl font-bold font-headline">
                             {estimation.estimatedTimeline.min} - {estimation.estimatedTimeline.max} {estimation.estimatedTimeline.unit}
                        </p>
                    </div>
                </div>
                
                <Separator />

                <div>
                    <h4 className="font-semibold mb-2">Rincian Fitur Utama:</h4>
                    <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                        {estimation.featureBreakdown.map((feature, index) => (
                            <li key={index}>{feature}</li>
                        ))}
                    </ul>
                </div>

                <Separator />

                 <div>
                    <h4 className="font-semibold mb-2">Catatan Tambahan:</h4>
                    <p className="text-sm text-muted-foreground italic">
                        {estimation.notes}
                    </p>
                </div>

            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
