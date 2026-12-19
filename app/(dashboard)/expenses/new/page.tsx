import { createExpense } from "@/lib/actions/expenses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default function NewExpensePage() {
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Add expense</h1>

      <form action={createExpense} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select id="category" name="category" defaultValue="acquisition">
            <option value="acquisition">Product acquisition</option>
            <option value="shipping">Shipping</option>
            <option value="packaging">Packaging</option>
            <option value="transport">Transportation</option>
            <option value="marketing">Marketing</option>
            <option value="other">Other</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₱)</Label>
          <Input id="amount" name="amount" type="number" step="0.01" min="0" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expense_date">Date</Label>
          <Input
            id="expense_date"
            name="expense_date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
          />
        </div>
        <Button type="submit">Save expense</Button>
      </form>
    </div>
  );
}
