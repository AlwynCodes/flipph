import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { formatPeso, formatDatePH } from "@/lib/utils";
import { calculateNetProfit } from "@/lib/profit";

export default async function SalesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sales } = await supabase
    .from("sales")
    .select(
      `id, transaction_date, status, delivery_fee, other_expenses, payment_method,
       customers ( name ),
       sale_items ( quantity, unit_price, products ( name, purchase_price ) )`
    )
    .eq("user_id", user!.id)
    .order("transaction_date", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Sales</h1>
          <p className="text-sm text-muted-foreground">{(sales ?? []).length} transactions</p>
        </div>
        <Link href="/sales/new">
          <Button>
            <Plus className="h-4 w-4" /> Record sale
          </Button>
        </Link>
      </div>

      {(sales ?? []).length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <p className="font-medium">No sales recorded yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Record a sale once an item is paid for.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Buyer</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Revenue</th>
                <th className="px-4 py-3 font-medium">Net profit</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {sales!.map((s: any) => {
                const item = s.sale_items?.[0];
                const { revenue, net } = calculateNetProfit({
                  sellingPrice: Number(item?.unit_price ?? 0),
                  quantity: item?.quantity ?? 0,
                  purchaseCost: Number(item?.products?.purchase_price ?? 0),
                  deliveryFee: Number(s.delivery_fee),
                  otherExpenses: Number(s.other_expenses),
                });

                return (
                  <tr key={s.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">{formatDatePH(s.transaction_date)}</td>
                    <td className="px-4 py-3 font-medium">{item?.products?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.customers?.name ?? "Walk-in"}</td>
                    <td className="px-4 py-3 capitalize">{s.payment_method.replace("_", " ")}</td>
                    <td className="px-4 py-3 font-display">{formatPeso(revenue)}</td>
                    <td
                      className={`px-4 py-3 font-display ${net >= 0 ? "text-primary" : "text-destructive"}`}
                    >
                      {formatPeso(net)}
                    </td>
                    <td className="px-4 py-3 capitalize">{s.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
