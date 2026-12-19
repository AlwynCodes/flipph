import { Package, Wallet, TrendingUp, Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatPeso } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // All figures below come straight from the database for this user.
  // Nothing here is a placeholder — a new account legitimately shows ₱0
  // and zero counts until products, listings, and sales exist.
  const [{ data: products }, { count: activeListings }, { data: soldItems }] =
    await Promise.all([
      supabase
        .from("products")
        .select("purchase_price, quantity, status")
        .eq("user_id", user!.id),
      supabase
        .from("listings")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .eq("status", "active"),
      supabase
        .from("sale_items")
        .select("quantity, unit_price, product_id")
        .eq("user_id", user!.id),
    ]);

  const inventoryValue = (products ?? []).reduce(
    (sum, p) => sum + Number(p.purchase_price) * p.quantity,
    0
  );
  const unitsSold = (soldItems ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const revenue = (soldItems ?? []).reduce(
    (sum, item) => sum + Number(item.unit_price) * item.quantity,
    0
  );

  const hasAnyData = (products ?? []).length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          An overview of your reselling business.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Inventory value"
          value={formatPeso(inventoryValue)}
          icon={Package}
        />
        <StatCard label="Revenue" value={formatPeso(revenue)} icon={TrendingUp} tone="accent" />
        <StatCard label="Units sold" value={String(unitsSold)} icon={Wallet} />
        <StatCard
          label="Active listings"
          value={String(activeListings ?? 0)}
          icon={Megaphone}
        />
      </div>

      {!hasAnyData && (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <p className="font-medium">No products yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first product to start tracking inventory, listings, and profit.
          </p>
        </div>
      )}
    </div>
  );
}
