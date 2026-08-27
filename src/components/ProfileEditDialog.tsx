import { FormEvent, useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AvatarPicker } from "@/components/AvatarPicker";
import { AVATAR_PRESETS } from "@/lib/avatars";
import { uploadAvatarPhoto, updateProfile } from "@/lib/profile";
import { Avatar as AvatarType, User } from "@/types";

interface ProfileEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
  onUpdated: (user: User) => void;
}

export function ProfileEditDialog({ open, onOpenChange, user, onUpdated }: ProfileEditDialogProps) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState<AvatarType>(user.avatar ?? { type: "preset", value: AVATAR_PRESETS[0].id });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(user.name);
      setAvatar(user.avatar ?? { type: "preset", value: AVATAR_PRESETS[0].id });
      setError(null);
    }
  }, [open, user]);

  async function handleSelectFile(file: File) {
    setUploading(true);
    setError(null);
    const result = await uploadAvatarPhoto(user.id, file);
    setUploading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }
    setAvatar({ type: "photo", value: result.url });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe seu nome.");
      return;
    }

    setSaving(true);
    const result = await updateProfile(user.id, { name: name.trim(), avatar });
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onUpdated({ ...user, name: name.trim(), avatar });
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Editar perfil"
      description="Atualize seu nome e sua foto de perfil."
    >
      <form onSubmit={handleSave} className="space-y-4">
        <AvatarPicker
          value={avatar}
          onSelectPreset={(id) => setAvatar({ type: "preset", value: id })}
          onSelectFile={handleSelectFile}
          name={name}
          uploading={uploading}
        />

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Nome</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        {error && <p className="text-sm text-expense">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
