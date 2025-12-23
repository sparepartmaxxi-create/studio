import BestSellingProducts from "@/components/admin/dashboard/best-selling-products";
import PageHeader from "@/components/admin/page-header";
import SalesChart from "@/components/admin/dashboard/sales-chart";
import StatsCards from "@/components/admin/dashboard/stats-cards";

export default function AdminDashboardPage() {
    return (
        <>
            <PageHeader title="Dashboard" description="Ringkasan performa toko Anda." />
            <div className="grid gap-4 md:gap-8">
                <StatsCards />
                <div className="grid gap-4 md:grid-cols-2">
                     <SalesChart />
                     <BestSellingProducts />
                </div>
            </div>
        </>
    )
}
