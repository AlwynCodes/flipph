import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { formatPeso, formatDatePH } from "@/lib/utils";
import { deleteListing, updateListingStatus } from "@/lib/actions/listings";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-accent/15 text-accent",
  reserved: "bg-blue-100 text-blue-700",
  sold: "bg-green-100 text-green-700",
  removed: "bg-muted text-muted-foreground",
};

export default async function ListingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Capped at 100 rows — paginate instead of raising this if volume grows,
  // to keep each request's memory footprint small on free-tier hosting.
  const { data: listings } = await supabase
    .from("listings")
    .select("id, title, marketplace_url, listed_price, status, listed_at, products ( name )")
    .eq("user_id", user!.id)
    .order("listed_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Listings</h1>
          <p className="text-sm text-muted-foreground">{(listings ?? []).length} listings</p>
        </div>
        <Link href="/listings/new">
          <Button>
            <Plus className="h-4 w-4" /> New listing
          </Button>
        </Link>
      </div>

      {(listings ?? []).length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <p className="font-medium">No listings yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Track a product you&apos;ve posted on Facebook Marketplace.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Listed</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings!.map((l: any) => (
                <tr key={l.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">{formatDatePH(l.listed_at)}</td>
                  <td className="px-4 py-3 font-medium">
                    {l.marketplace_url ? (
                      <a href={l.marketplace_url} target="_blank" className="hover:underline">
                        {l.title}
                      </a>
                    ) : (
                      l.title
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{l.products?.name ?? "—"}</td>
                  <td className="px-4 py-3 font-display">{formatPeso(Number(l.listed_price))}</td>
                  <td className="px-4 py-3">
                    <form action={async (fd) => {
                      "use server";
                      await updateListingStatus(l.id, String(fd.get("status")));
                    }}>
                      <select
                        name="status"
                        defaultValue={l.status}
                        onChange={(e) => e.target.form?.requestSubmit()}
                        className={`rounded-full border-0 px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[l.status]}`}
                      >
                        <option value="active">Active</option>
                        <option value="reserved">Reserved</option>
                        <option value="sold">Sold</option>
                        <option value="removed">Removed</option>
                      </select>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteListing.bind(null, l.id)}>
                      <Button variant="destructive" size="sm" type="submit">
                        Delete
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
