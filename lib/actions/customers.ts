"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createCustomer(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const contactNumber = String(formData.get("contact_number") ?? "").trim() || null;
  const facebookUrl = String(formData.get("facebook_url") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) throw new Error("Customer name is required");

  const { error } = await supabase.from("customers").insert({
    user_id: user.id,
    name,
    contact_number: contactNumber,
    facebook_url: facebookUrl,
    notes,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/customers");
  redirect("/customers");
}

export async function deleteCustomer(customerId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", customerId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/customers");
}
