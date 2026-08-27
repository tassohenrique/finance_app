import { ChangeEvent, useRef } from "react";
import { Camera } from "lucide-react";
import { AVATAR_PRESETS } from "@/lib/avatars";
import { Avatar as AvatarType } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface AvatarPickerProps {
  value: AvatarType;
  onChange: (avatar: AvatarType) => void;
  name: string;
}

const MAX_PHOTO_SIZE = 1.5 * 1024 * 1024; // 1.5MB — localStorage tem espaço limitado

export function AvatarPicker({ value, onChange, name }: AvatarPickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_PHOTO_SIZE) {
      alert("Escolha uma imagem de até 1,5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => onChange({ type: "photo", value: reader.result as string });
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">Foto de perfil</label>

      <div className="mb-3 flex items-center gap-3">
        <Avatar avatar={value} name={name || "Você"} size="lg" />
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink hover:bg-subtle focus-ring"
          >
            <Camera size={14} />
            Enviar foto
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </div>

      <p className="mb-2 text-xs text-muted">Ou escolha um avatar:</p>
      <div className="flex flex-wrap gap-2">
        {AVATAR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange({ type: "preset", value: preset.id })}
            aria-label={`Escolher avatar ${preset.emoji}`}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-base transition-transform focus-ring",
              value.type === "preset" && value.value === preset.id
                ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                : "hover:scale-110"
            )}
            style={{ backgroundColor: preset.bg }}
          >
            {preset.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
