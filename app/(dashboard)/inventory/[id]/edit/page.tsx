import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateProduct, getProductImageUrl } from "@/lib/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user!.id)
    .single();

  if (!product) notFound();

  const { data: images } = await supabase
    .from("product_images")
    .select("id, storage_path")
    .eq("product_id", params.id)
    .order("sort_order");

  const updateWithId = updateProduct.bind(null, params.id);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Edit product</h1>

      {images && images.length > 0 && (
        <div className="flex gap-2">
          {await Promise.all(
            images.map(async (img) => (
              <img
                key={img.id}
                src={await getProductImageUrl(img.storage_path)}
                alt=""
                className="h-16 w-16 rounded-md border border-border object-cover"
              />
            ))
          )}
        </div>
      )}

      <form action={updateWithId} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Product name</Label>
          <Input id="name" name="name" defaultValue={product.name} required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" defaultValue={product.description ?? ""} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category" defaultValue={product.category ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="condition">Condition</Label>
            <Select id="condition" name="condition" defaultValue={product.condition}>
              <option value="brand_new">Brand New</option>
              <option value="like_new">Like New</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="for_repair">For Repair</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="purchase_price">Purchase cost (₱)</Label>
            <Input
              id="purchase_price"
              name="purchase_price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product.purchase_price}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="selling_price">Selling price (₱)</Label>
            <Input
              id="selling_price"
              name="selling_price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product.selling_price}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              defaultValue={product.quantity}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select id="status" name="status" defaultValue={product.status}>
            <option value="available">Available</option>
            <option value="listed">Listed</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
            <option value="archived">Archived</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="images">Add more photos</Label>
          <Input id="images" name="images" type="file" accept="image/*" multiple />
        </div>

        <Button type="submit">Save changes</Button>
      </form>
    </div>
  );
}
