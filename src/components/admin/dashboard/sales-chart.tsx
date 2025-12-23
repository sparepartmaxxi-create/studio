'use client';
import { useApp } from '@/components/app-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { useMemo, useState } from 'react';
import {
  ChartTooltip,
  ChartTooltipContent,
  ChartContainer,
} from '@/components/ui/chart';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '12m';

interface SalesChartProps {
    className?: string;
}

export default function SalesChart({ className }: SalesChartProps) {
  const { state } = useApp();
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');

  const chartData = useMemo(() => {
    const now = new Date();
    const { transactions } = state;

    if (timeRange === '7d') {
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d;
      }).reverse();

      return last7Days.map((day) => {
        const dayString = day.toLocaleDateString('id-ID', {
          month: 'short',
          day: 'numeric',
        });
        const total = transactions
          .filter((t) => {
            const tDate = new Date(t.createdAt);
            return (
              tDate.getDate() === day.getDate() &&
              tDate.getMonth() === day.getMonth() &&
              tDate.getFullYear() === day.getFullYear()
            );
          })
          .reduce((acc, t) => acc + t.total, 0);
        return { name: dayString, total: total };
      });
    }

    if (timeRange === '30d') {
        const last30Days = Array.from({ length: 30 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - i);
          return d;
        }).reverse();
  
        return last30Days.map((day) => {
          const dayString = day.toLocaleDateString('id-ID', {
            month: 'short',
            day: 'numeric',
          });
          const total = transactions
            .filter((t) => {
              const tDate = new Date(t.createdAt);
              return (
                tDate.getDate() === day.getDate() &&
                tDate.getMonth() === day.getMonth() &&
                tDate.getFullYear() === day.getFullYear()
              );
            })
            .reduce((acc, t) => acc + t.total, 0);
          return { name: dayString, total };
        });
      }

    if (timeRange === '12m') {
      const monthMap: { [key: string]: number } = {};
      const monthOrder = Array.from({length: 12}, (_, i) => {
        const d = new Date(now.getFullYear(), i, 1);
        return d.toLocaleDateString('id-ID', { month: 'short' });
      });

      monthOrder.forEach(month => monthMap[month] = 0);

      transactions.forEach((t) => {
        const tDate = new Date(t.createdAt);
        if (tDate.getFullYear() === now.getFullYear()) {
          const month = tDate.toLocaleDateString('id-ID', { month: 'short' });
          monthMap[month] = (monthMap[month] || 0) + t.total;
        }
      });

      return monthOrder.map(month => ({
        name: month,
        total: monthMap[month],
      }));
    }

    return [];
  }, [state.transactions, timeRange]);

  const chartConfig = {
    total: {
      label: 'Total',
      color: 'hsl(var(--primary))',
    },
  } satisfies import('@/components/ui/chart').ChartConfig;

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Total Penjualan</CardTitle>
        <Tabs
          defaultValue="7d"
          className="flex-end"
          onValueChange={(value) => setTimeRange(value as TimeRange)}
        >
          <TabsList>
            <TabsTrigger value="7d">Mingguan</TabsTrigger>
            <TabsTrigger value="30d">Bulanan</TabsTrigger>
            <TabsTrigger value="12m">Tahunan</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
          <BarChart data={chartData}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `Rp${Number(value) / 1000}k`}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) =>
                    `Rp ${Number(value).toLocaleString('id-ID')}`
                  }
                  cursorClassName="fill-primary/20"
                />
              }
            />
            <Bar
              dataKey="total"
              fill="var(--color-total)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
