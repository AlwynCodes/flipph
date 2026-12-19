import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/server";
import { formatPeso } from "@/lib/utils";
import { calculateNetProfit } from "@/lib/profit";

// Loaded only when this route renders, instead of bundling recharts
// into every page's server render — keeps per-request memory down.
const SalesChart = dynamic(() =>
  import("@/components/dashboard/sales-chart").then((m) => m.SalesChart)
);

export default async function ReportsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Last 6 months only — enough for a trend view without pulling a
  // user's full sales history into memory on every report view.
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const { data: sales } = await supabase
    .from("sales")
    .select(
      `transaction_date, delivery_fee, other_expenses,
       sale_items ( quantity, unit_price, products ( name, purchase_price ) )`
    )
    .eq("user_id", user!.id)
    .eq("status", "completed")
    .gte("transaction_date", sixMonthsAgo.toISOString().slice(0, 10))
    .limit(500);

  const { data: products } = await supabase
    .from("products")
    .select("name, purchase_price, selling_price, quantity, status")
    .eq("user_id", user!.id)
    .limit(500);

  const monthly = new Map<string, { revenue: number; profit: number }>();
  const productTotals = new Map<string, { units: number; revenue: number; profit: number }>();

  for (const s of sales ?? []) {
    const monthKey = new Intl.DateTimeFormat("en-PH", { month: "short", year: "2-digit" }).format(
      new Date(s.transaction_date)
    );
    const entry = monthly.get(monthKey) ?? { revenue: 0, profit: 0 };

    for (const item of (s as any).sale_items ?? []) {
      const { revenue, net } = calculateNetProfit({
        sellingPrice: Number(item.unit_price),
        quantity: item.quantity,
        purchaseCost: Number(item.products?.purchase_price ?? 0),
        deliveryFee: Number(s.delivery_fee) / ((s as any).sale_items?.length || 1),
        otherExpenses: Number(s.other_expenses) / ((s as any).sale_items?.length || 1),
      });
      entry.revenue += revenue;
      entry.profit += net;

      const name = item.products?.name ?? "Unknown";
      const pt = productTotals.get(name) ?? { units: 0, revenue: 0, profit: 0 };
      pt.units += item.quantity;
      pt.revenue += revenue;
      pt.profit += net;
      productTotals.set(name, pt);
    }

    monthly.set(monthKey, entry);
  }

  const chartData = Array.from(monthly.entries()).map(([month, v]) => ({ month, ...v }));
  const topByProfit = Array.from(productTotals.entries())
    .sort((a, b) => b[1].profit - a[1].profit)
    .slice(0, 5);
  const unsold = (products ?? []).filter((p) => p.status === "available" || p.status === "listed");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground">Last 6 months of completed sales</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="mb-4 font-medium">Revenue vs. net profit by month</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground">No completed sales in this period yet.</p>
        ) : (
          <SalesChart data={chartData} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 font-medium">Most profitable products</h2>
          {topByProfit.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not enough sales data yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {topByProfit.map(([name, v]) => (
                <li key={name} className="flex justify-between border-b border-border pb-2 last:border-0">
                  <span>{name} <span className="text-muted-foreground">({v.units} sold)</span></span>
                  <span className="font-display">{formatPeso(v.profit)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 font-medium">Unsold inventory</h2>
          {unsold.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everything in stock is accounted for.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {unsold.slice(0, 10).map((p) => (
                <li key={p.name} className="flex justify-between border-b border-border pb-2 last:border-0">
                  <span>{p.name} <span className="text-muted-foreground">({p.quantity} left)</span></span>
                  <span className="font-display">{formatPeso(Number(p.selling_price))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
