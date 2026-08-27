import { supabase } from "@/lib/supabase";
import { Avatar } from "@/types";

export const MAX_PHOTO_SIZE_BYTES = 1.5 * 1024 * 1024; // 1,5MB

export async function uploadAvatarPhoto(
  userId: string,
  file: File
): Promise<{ url: string } | { error: string }> {
  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return { error: "Escolha uma imagem de até 1,5MB." };
  }

  const extension = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true, cacheControl: "3600" });

  if (uploadError) return { error: "Não foi possível enviar a foto. Tente novamente." };

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return { url: data.publicUrl };
}

export async function updateProfile(
  userId: string,
  updates: { name?: string; avatar?: Avatar }
): Promise<{ error?: string }> {
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.avatar !== undefined) {
    payload.avatar_type = updates.avatar.type;
    payload.avatar_value = updates.avatar.value;
  }

  const { error } = await supabase.from("profiles").update(payload).eq("id", userId);
  if (error) return { error: "Não foi possível salvar as alterações. Tente novamente." };
  return {};
}
