import { createCustomer } from "@/lib/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewCustomerPage() {
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Add customer</h1>

      <form action={createCustomer} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact_number">Contact number</Label>
          <Input id="contact_number" name="contact_number" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="facebook_url">Facebook profile / conversation URL</Label>
          <Input id="facebook_url" name="facebook_url" type="url" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Input id="notes" name="notes" />
        </div>
        <Button type="submit">Save customer</Button>
      </form>
    </div>
  );
}
