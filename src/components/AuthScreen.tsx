import { FormEvent, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { registerUser, loginUser } from "@/lib/auth";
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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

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
        if ("error" in result) setError(result.error);
        else onAuthenticated(result.user);
      } else {
        const result = await loginUser(email, password);
        if ("error" in result) setError(result.error);
        else onAuthenticated(result.user);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-lg font-semibold text-ink">Finanças</h1>
          <p className="mt-1 text-sm text-muted">Controle pessoal de receitas e despesas</p>
        </div>

        <Card>
          <div className="mb-5 grid grid-cols-2 rounded-lg bg-subtle p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-colors focus-ring",
                mode === "login" ? "bg-canvas text-ink shadow-sm" : "text-muted"
              )}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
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
              <AvatarPicker value={avatar} onChange={setAvatar} name={name} />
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

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Aguarde..." : mode === "signup" ? "Criar conta" : "Entrar"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-xs text-muted">
          Seus dados ficam salvos apenas neste navegador.
        </p>
      </div>
    </div>
  );
}
