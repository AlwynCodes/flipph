"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createListing(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const productId = String(formData.get("product_id"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const marketplaceUrl = String(formData.get("marketplace_url") ?? "").trim() || null;
  const listedPrice = Number(formData.get("listed_price") ?? 0);
  const listedAt = String(formData.get("listed_at") || new Date().toISOString().slice(0, 10));

  if (!productId || !title || !listedPrice) throw new Error("Product, title, and price are required");

  const { error } = await supabase.from("listings").insert({
    user_id: user.id,
    product_id: productId,
    title,
    description,
    marketplace_url: marketplaceUrl,
    listed_price: listedPrice,
    listed_at: listedAt,
  });
  if (error) throw new Error(error.message);

  await supabase.from("products").update({ status: "listed" }).eq("id", productId).eq("user_id", user.id);

  revalidatePath("/listings");
  revalidatePath("/inventory");
  redirect("/listings");
}

export async function updateListingStatus(listingId: string, status: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("listings")
    .update({ status })
    .eq("id", listingId)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/listings");
}

export async function deleteListing(listingId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/listings");
}
