"use client";

import { useMemo, useState } from "react";
import { createSale } from "@/lib/actions/sales";
import { calculateNetProfit } from "@/lib/profit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatPeso } from "@/lib/utils";

type Product = { id: string; name: string; purchase_price: number; selling_price: number; quantity: number };
type Customer = { id: string; name: string };

export function SaleForm({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(products[0]?.selling_price ?? 0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [otherExpenses, setOtherExpenses] = useState(0);

  const selectedProduct = products.find((p) => p.id === productId);

  const profit = useMemo(
    () =>
      calculateNetProfit({
        sellingPrice: unitPrice,
        quantity,
        purchaseCost: selectedProduct?.purchase_price ?? 0,
        deliveryFee,
        otherExpenses,
      }),
    [unitPrice, quantity, selectedProduct, deliveryFee, otherExpenses]
  );

  return (
    <form action={createSale} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="product_id">Product</Label>
        <Select
          id="product_id"
          name="product_id"
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            const p = products.find((pr) => pr.id === e.target.value);
            if (p) setUnitPrice(p.selling_price);
          }}
          required
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.quantity} in stock)
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer_id">Buyer (optional)</Label>
        <Select id="customer_id" name="customer_id" defaultValue="">
          <option value="">Walk-in / unrecorded</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit_price">Selling price (₱)</Label>
          <Input
            id="unit_price"
            name="unit_price"
            type="number"
            step="0.01"
            min="0"
            value={unitPrice}
            onChange={(e) => setUnitPrice(Number(e.target.value))}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="payment_method">Payment method</Label>
          <Select id="payment_method" name="payment_method" defaultValue="cash">
            <option value="cash">Cash</option>
            <option value="gcash">GCash</option>
            <option value="maya">Maya</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cod">Cash on Delivery</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="delivery_method">Delivery method</Label>
          <Select id="delivery_method" name="delivery_method" defaultValue="meetup">
            <option value="meetup">Meetup</option>
            <option value="lalamove">Lalamove</option>
            <option value="jt_express">J&amp;T Express</option>
            <option value="flash_express">Flash Express</option>
            <option value="other">Other</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="delivery_fee">Delivery fee (₱)</Label>
          <Input
            id="delivery_fee"
            name="delivery_fee"
            type="number"
            step="0.01"
            min="0"
            value={deliveryFee}
            onChange={(e) => setDeliveryFee(Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="other_expenses">Other expenses (₱)</Label>
          <Input
            id="other_expenses"
            name="other_expenses"
            type="number"
            step="0.01"
            min="0"
            value={otherExpenses}
            onChange={(e) => setOtherExpenses(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Order status</Label>
          <Select id="status" name="status" defaultValue="completed">
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="transaction_date">Date</Label>
          <Input
            id="transaction_date"
            name="transaction_date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
          />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-secondary/50 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Revenue</span>
          <span className="font-display">{formatPeso(profit.revenue)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Product cost</span>
          <span className="font-display">{formatPeso(profit.cost)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-border pt-2 font-medium">
          <span>Net profit ({profit.margin.toFixed(1)}% margin)</span>
          <span className={`font-display ${profit.net >= 0 ? "text-primary" : "text-destructive"}`}>
            {formatPeso(profit.net)}
          </span>
        </div>
      </div>

      <Button type="submit">Record sale</Button>
    </form>
  );
}
