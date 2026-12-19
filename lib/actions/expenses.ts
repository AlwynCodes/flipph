"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createExpense(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const category = String(formData.get("category"));
  const description = String(formData.get("description") ?? "").trim() || null;
  const amount = Number(formData.get("amount") ?? 0);
  const expenseDate = String(formData.get("expense_date") || new Date().toISOString().slice(0, 10));
  const saleId = String(formData.get("sale_id") || "") || null;

  if (!category || !amount) throw new Error("Category and amount are required");

  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    sale_id: saleId,
    category,
    description,
    amount,
    expense_date: expenseDate,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  redirect("/expenses");
}

export async function deleteExpense(expenseId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
}
