"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Creates a sale with a single line item (one product per sale, the
 * common case for a reseller). Marks the product sold, decrements
 * quantity, and records delivery/other expenses as part of the sale.
 */
export async function createSale(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const productId = String(formData.get("product_id"));
  const customerId = String(formData.get("customer_id") || "") || null;
  const quantity = Number(formData.get("quantity") ?? 1);
  const unitPrice = Number(formData.get("unit_price") ?? 0);
  const paymentMethod = String(formData.get("payment_method"));
  const deliveryMethod = String(formData.get("delivery_method"));
  const deliveryFee = Number(formData.get("delivery_fee") ?? 0);
  const otherExpenses = Number(formData.get("other_expenses") ?? 0);
  const status = String(formData.get("status") || "completed");
  const transactionDate = String(formData.get("transaction_date") || new Date().toISOString().slice(0, 10));

  if (!productId || !unitPrice) throw new Error("Product and selling price are required");

  const { data: sale, error: saleError } = await supabase
    .from("sales")
    .insert({
      user_id: user.id,
      customer_id: customerId,
      payment_method: paymentMethod,
      delivery_method: deliveryMethod,
      delivery_fee: deliveryFee,
      other_expenses: otherExpenses,
      status,
      transaction_date: transactionDate,
    })
    .select("id")
    .single();

  if (saleError) throw new Error(saleError.message);

  const { error: itemError } = await supabase.from("sale_items").insert({
    sale_id: sale.id,
    user_id: user.id,
    product_id: productId,
    quantity,
    unit_price: unitPrice,
  });

  if (itemError) throw new Error(itemError.message);

  if (status === "completed") {
    const { data: product } = await supabase
      .from("products")
      .select("quantity")
      .eq("id", productId)
      .single();

    const remaining = Math.max((product?.quantity ?? quantity) - quantity, 0);

    await supabase
      .from("products")
      .update({ quantity: remaining, status: remaining > 0 ? "available" : "sold" })
      .eq("id", productId)
      .eq("user_id", user.id);
  }

  revalidatePath("/sales");
  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/sales");
}

