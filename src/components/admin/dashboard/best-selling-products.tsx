'use client';
import { useApp } from '@/components/app-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMemo, useState } from 'react';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import type { Product, TransactionItem } from '@/lib/types';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '12m';

interface BestSellingProductsProps {
    className?: string;
}

export default function BestSellingProducts({ className }: BestSellingProductsProps) {
  const { state } = useApp();
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');

  const bestSellers = useMemo(() => {
    const now = new Date();
    const { transactions, products } = state;

    const salesByProduct: { [productId: string]: number } = {};

    const filteredTransactions = transactions.filter(tx => {
        const txDate = new Date(tx.createdAt);
        if (timeRange === '7d') {
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return txDate >= sevenDaysAgo;
        }
        if (timeRange === '30d') {
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return txDate >= thirtyDaysAgo;
        }
        if (timeRange === '12m') {
            return txDate.getFullYear() === now.getFullYear();
        }
        return false;
    });

    filteredTransactions.forEach(tx => {
        tx.items.forEach(item => {
            salesByProduct[item.productId] = (salesByProduct[item.productId] || 0) + item.qty;
        });
    });

    const sortedProducts = Object.keys(salesByProduct)
      .map(productId => {
        const product = products.find(p => p.productId === productId);
        return {
          product,
          totalSold: salesByProduct[productId],
        };
      })
      .filter(item => item.product) // Filter out items where product was not found
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 10); // Get top 10

    return sortedProducts as { product: Product, totalSold: number }[];

  }, [state.transactions, state.products, timeRange]);

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
            <CardTitle>Produk Terlaris</CardTitle>
            <CardDescription>Produk dengan penjualan terbanyak.</CardDescription>
        </div>
        <Tabs
          defaultValue="7d"
          className="flex-end"
          onValueChange={(value) => setTimeRange(value as TimeRange)}
        >
          <TabsList>
            <TabsTrigger value="7d">7H</TabsTrigger>
            <TabsTrigger value="30d">30H</TabsTrigger>
            <TabsTrigger value="12m">12B</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px]">
            {bestSellers.length > 0 ? (
                 <div className="space-y-4">
                    {bestSellers.map(({ product, totalSold }, index) => (
                        <div key={product.productId} className="flex items-center gap-4">
                             <Image
                                src={product.imageUrl}
                                alt={product.name}
                                width={40}
                                height={40}
                                className="rounded-md object-cover"
                            />
                            <div className="flex-1">
                                <p className="font-medium text-sm truncate">{product.name}</p>
                                <p className="text-xs text-muted-foreground">{product.category}</p>
                            </div>
                            <p className="font-bold text-lg font-headline">
                                {totalSold}
                                <span className="text-xs font-normal text-muted-foreground"> terjual</span>
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                    <p>Tidak ada data penjualan pada periode ini.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
