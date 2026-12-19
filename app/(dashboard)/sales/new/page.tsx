import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SaleForm } from "@/components/dashboard/sale-form";
import { Button } from "@/components/ui/button";

export default async function NewSalePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: products }, { data: customers }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, purchase_price, selling_price, quantity")
      .eq("user_id", user!.id)
      .gt("quantity", 0)
      .order("name"),
    supabase.from("customers").select("id, name").eq("user_id", user!.id).order("name"),
  ]);

  if (!products || products.length === 0) {
    return (
      <div className="max-w-xl space-y-4">
        <h1 className="font-display text-2xl font-bold">Record sale</h1>
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <p className="font-medium">No sellable inventory</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a product with quantity greater than zero before recording a sale.
          </p>
          <Link href="/inventory/new" className="mt-4 inline-block">
            <Button>Add product</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Record sale</h1>
      <SaleForm products={products} customers={customers ?? []} />
    </div>
  );
}
