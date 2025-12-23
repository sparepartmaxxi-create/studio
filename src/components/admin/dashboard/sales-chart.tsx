'use client';
import { useApp } from '@/components/app-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useMemo } from 'react';
import {
    ChartTooltip,
    ChartTooltipContent,
    ChartContainer,
  } from "@/components/ui/chart"

export default function SalesChart() {
  const { state } = useApp();

  const chartData = useMemo(() => {
    const data: { [key: string]: number } = {};
    state.transactions.forEach((t) => {
      const date = new Date(t.createdAt).toLocaleDateString('id-ID', {
        month: 'short',
        day: 'numeric',
      });
      if (!data[date]) {
        data[date] = 0;
      }
      data[date] += t.total;
    });
    
    // Get last 7 days for the chart
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
      }).reverse();
    
    return last7Days.map(day => ({
        name: day,
        total: data[day] || 0,
    }));

  }, [state.transactions]);

  const chartConfig = {
    total: {
      label: "Total",
      color: "hsl(var(--primary))",
    },
  } satisfies import("@/components/ui/chart").ChartConfig

  return (
    <Card>
      <CardHeader>
        <CardTitle>Penjualan 7 Hari Terakhir</CardTitle>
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
            <Tooltip
              content={<ChartTooltipContent
                formatter={(value) => `Rp ${Number(value).toLocaleString('id-ID')}`}
                cursorClassName="fill-primary/20"
              />}
            />
            <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
