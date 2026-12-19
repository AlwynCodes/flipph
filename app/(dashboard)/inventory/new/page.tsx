import { createProduct } from "@/lib/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default function NewProductPage() {
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Add product</h1>

      <form action={createProduct} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Product name</Label>
          <Input id="name" name="name" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category" placeholder="Electronics" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="condition">Condition</Label>
            <Select id="condition" name="condition" defaultValue="good">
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
            <Input id="purchase_price" name="purchase_price" type="number" step="0.01" min="0" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="selling_price">Selling price (₱)</Label>
            <Input id="selling_price" name="selling_price" type="number" step="0.01" min="0" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" name="quantity" type="number" min="1" defaultValue={1} required />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select id="status" name="status" defaultValue="available">
            <option value="available">Available</option>
            <option value="listed">Listed</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
            <option value="archived">Archived</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="images">Photos</Label>
          <Input id="images" name="images" type="file" accept="image/*" multiple />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit">Save product</Button>
        </div>
      </form>
    </div>
  );
}
