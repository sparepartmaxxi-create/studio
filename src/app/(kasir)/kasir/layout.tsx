import KasirHeader from "@/components/kasir/kasir-header";

export default function KasirLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <KasirHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}
