"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const CONDITIONS = ["brand_new", "like_new", "good", "fair", "for_repair"] as const;
const STATUSES = ["available", "listed", "reserved", "sold", "archived"] as const;

function parseProductForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    category: String(formData.get("category") ?? "").trim() || null,
    condition: formData.get("condition") as (typeof CONDITIONS)[number],
    purchase_price: Number(formData.get("purchase_price") ?? 0),
    selling_price: Number(formData.get("selling_price") ?? 0),
    quantity: Number(formData.get("quantity") ?? 1),
    status: formData.get("status") as (typeof STATUSES)[number],
  };
}

export async function createProduct(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const fields = parseProductForm(formData);
  if (!fields.name) throw new Error("Product name is required");

  const { data: product, error } = await supabase
    .from("products")
    .insert({ ...fields, user_id: user.id })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const images = formData.getAll("images") as File[];
  await uploadImagesForProduct(product.id, user.id, images);

  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function updateProduct(productId: string, formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const fields = parseProductForm(formData);
  if (!fields.name) throw new Error("Product name is required");

  const { error } = await supabase
    .from("products")
    .update(fields)
    .eq("id", productId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  const images = formData.getAll("images") as File[];
  await uploadImagesForProduct(productId, user.id, images);

  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function deleteProduct(productId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/inventory");
}

async function uploadImagesForProduct(productId: string, userId: string, images: File[]) {
  const supabase = createClient();
  const realImages = images.filter((f) => f && f.size > 0);

  for (const [i, file] of realImages.entries()) {
    const ext = file.name.split(".").pop();
    const path = `${userId}/${productId}/${Date.now()}-${i}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: false });

    if (uploadError) continue; // skip a failed file rather than aborting the whole save

    await supabase.from("product_images").insert({
      product_id: productId,
      user_id: userId,
      storage_path: path,
      sort_order: i,
    });
  }
}

export async function getProductImageUrl(storagePath: string) {
  const supabase = createClient();
  const { data } = supabase.storage.from("product-images").getPublicUrl(storagePath);
  return data.publicUrl;
}
