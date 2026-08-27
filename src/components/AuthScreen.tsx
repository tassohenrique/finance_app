import { FormEvent, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { registerUser, loginUser } from "@/lib/auth";
import { uploadAvatarPhoto, updateProfile } from "@/lib/profile";
import { AvatarPicker } from "@/components/AvatarPicker";
import { AVATAR_PRESETS } from "@/lib/avatars";
import { Avatar as AvatarType, User } from "@/types";
import { cn } from "@/lib/utils";

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatar, setAvatar] = useState<AvatarType>({ type: "preset", value: AVATAR_PRESETS[0].id });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function switchMode(next: "login" | "signup") {
    setMode(next);
    setError(null);
    setInfo(null);
  }

  function handleSelectFile(file: File) {
    setAvatarFile(file);
    setAvatar({ type: "photo", value: URL.createObjectURL(file) }); // pré-visualização local
  }

  function handleSelectPreset(id: string) {
    setAvatarFile(null);
    setAvatar({ type: "preset", value: id });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError("Preencha e-mail e senha.");
      return;
    }
    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) {
          setError("Informe seu nome.");
          return;
        }
        if (password !== confirmPassword) {
          setError("As senhas não coincidem.");
          return;
        }

        const result = await registerUser(name, email, password, avatar);

        if (result.status === "error") {
          setError(result.message);
          return;
        }
        if (result.status === "confirm_email") {
          setInfo(
            "Enviamos um e-mail de confirmação para você. Depois de confirmar, é só entrar normalmente." +
              (avatarFile ? " A foto escolhida pode ser adicionada depois, em \"Editar perfil\"." : "")
          );
          return;
        }

        let finalUser = result.user;
        if (avatarFile) {
          const uploadResult = await uploadAvatarPhoto(result.user.id, avatarFile);
          if ("url" in uploadResult) {
            const photoAvatar: AvatarType = { type: "photo", value: uploadResult.url };
            await updateProfile(result.user.id, { avatar: photoAvatar });
            finalUser = { ...result.user, avatar: photoAvatar };
          }
        }

        onAuthenticated(finalUser);
      } else {
        const result = await loginUser(email, password);
        if (result.status === "error") {
          setError(result.message);
          return;
        }
        if (result.status === "success") onAuthenticated(result.user);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-lg font-semibold text-ink">Finanças</h1>
          <p className="mt-1 text-sm text-muted">Controle pessoal de receitas e despesas</p>
        </div>

        <Card>
          <div className="mb-5 grid grid-cols-2 rounded-lg bg-subtle p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-colors focus-ring",
                mode === "login" ? "bg-canvas text-ink shadow-sm" : "text-muted"
              )}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-colors focus-ring",
                mode === "signup" ? "bg-canvas text-ink shadow-sm" : "text-muted"
              )}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Nome</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" />
              </div>
            )}

            {mode === "signup" && (
              <AvatarPicker
                value={avatar}
                onSelectPreset={handleSelectPreset}
                onSelectFile={handleSelectFile}
                name={name}
              />
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">E-mail</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Senha</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Confirmar senha</label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a senha"
                />
              </div>
            )}

            {error && <p className="text-sm text-expense">{error}</p>}
            {info && <p className="text-sm text-income">{info}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Aguarde..." : mode === "signup" ? "Criar conta" : "Entrar"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-xs text-muted">
          Seus dados ficam protegidos por login e visíveis só para você.
        </p>
      </div>
    </div>
  );
}
