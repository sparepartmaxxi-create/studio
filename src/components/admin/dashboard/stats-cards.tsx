'use client';
import { useApp } from '@/components/app-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Package, Users, CreditCard } from 'lucide-react';
import { useMemo } from 'react';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function StatsCards() {
  const { state } = useApp();

  const { totalRevenue, totalSales, totalProducts, newCustomers } =
    useMemo(() => {
      const totalRevenue = state.transactions.reduce(
        (acc, t) => acc + t.total,
        0
      );
      const totalSales = state.transactions.length;
      const totalProducts = state.products.length;
      const newCustomers = state.users.filter(u => u.role === 'kasir').length; // Simplified for demo

      return { totalRevenue, totalSales, totalProducts, newCustomers };
    }, [state.transactions, state.products, state.users]);

  const stats = [
    {
      title: 'Total Pendapatan',
      value: formatCurrency(totalRevenue),
      icon: DollarSign,
      description: 'Total pendapatan dari semua penjualan.',
    },
    {
      title: 'Total Penjualan',
      value: `+${totalSales.toLocaleString('id-ID')}`,
      icon: CreditCard,
      description: 'Jumlah transaksi yang berhasil.',
    },
    {
      title: 'Jumlah Produk',
      value: totalProducts,
      icon: Package,
      description: 'Total produk yang terdaftar.',
    },
    {
      title: 'Jumlah Pengguna',
      value: `+${newCustomers}`,
      icon: Users,
      description: 'Total pengguna kasir terdaftar.',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
