import { AVATAR_PRESETS } from "@/lib/avatars";
import { Avatar as AvatarType } from "@/types";
import { cn } from "@/lib/utils";

interface AvatarProps {
  avatar?: AvatarType;
  name: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-8 w-8 text-base",
  md: "h-10 w-10 text-lg",
  lg: "h-20 w-20 text-3xl",
};

export function Avatar({ avatar, name, size = "md" }: AvatarProps) {
  if (avatar?.type === "photo") {
    return (
      <img
        src={avatar.value}
        alt={`Foto de perfil de ${name}`}
        className={cn("shrink-0 rounded-full border border-border object-cover", sizeClasses[size])}
      />
    );
  }

  const preset =
    AVATAR_PRESETS.find((p) => p.id === avatar?.value) ?? AVATAR_PRESETS[0];

  return (
    <div
      className={cn("flex shrink-0 items-center justify-center rounded-full", sizeClasses[size])}
      style={{ backgroundColor: preset.bg }}
      aria-hidden
    >
      {preset.emoji}
    </div>
  );
}
