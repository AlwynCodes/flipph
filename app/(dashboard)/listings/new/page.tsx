import { createClient } from "@/lib/supabase/server";
import { createListing } from "@/lib/actions/listings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default async function NewListingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, selling_price")
    .eq("user_id", user!.id)
    .neq("status", "archived")
    .order("name")
    .limit(200);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">New listing</h1>

      <form action={createListing} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="product_id">Product</Label>
          <Select id="product_id" name="product_id" required>
            {(products ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Listing title</Label>
          <Input id="title" name="title" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Listing description</Label>
          <Input id="description" name="description" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="marketplace_url">Facebook Marketplace URL</Label>
          <Input id="marketplace_url" name="marketplace_url" type="url" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="listed_price">Listed price (₱)</Label>
            <Input id="listed_price" name="listed_price" type="number" step="0.01" min="0" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="listed_at">Date listed</Label>
            <Input id="listed_at" name="listed_at" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
          </div>
        </div>
        <Button type="submit">Save listing</Button>
      </form>
    </div>
  );
}
