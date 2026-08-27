import { supabase } from "@/lib/supabase";
import { Avatar, User } from "@/types";

// Autenticação real via Supabase Auth: a senha nunca fica visível nem para
// o próprio banco (o Supabase guarda apenas um hash), e cada sessão usa um
// token que expira e é renovado automaticamente.

export type AuthResult =
  | { status: "success"; user: User }
  | { status: "confirm_email" }
  | { status: "error"; message: string };

export async function registerUser(
  name: string,
  email: string,
  password: string,
  avatar: Avatar
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { name: name.trim() } },
  });

  if (error) return { status: "error", message: translateAuthError(error.message) };
  if (!data.user) return { status: "error", message: "Não foi possível criar a conta." };

  if (!data.session) {
    // Confirmação de e-mail está ativada nas configurações do projeto Supabase.
    return { status: "confirm_email" };
  }

  // O perfil já foi criado automaticamente por um trigger no banco
  // (ver supabase/schema.sql); aqui só salvamos o avatar escolhido.
  await supabase
    .from("profiles")
    .update({ avatar_type: avatar.type, avatar_value: avatar.value })
    .eq("id", data.user.id);

  return {
    status: "success",
    user: { id: data.user.id, name: name.trim(), email: data.user.email ?? email, avatar },
  };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) return { status: "error", message: translateAuthError(error.message) };
  if (!data.user) return { status: "error", message: "Não foi possível entrar." };

  const user = await fetchProfile(data.user.id, data.user.email ?? email, fallbackName(data.user));
  return { status: "success", user };
}

export async function logoutUser() {
  await supabase.auth.signOut();
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return fetchProfile(data.user.id, data.user.email ?? "", fallbackName(data.user));
}

function fallbackName(authUser: { user_metadata?: Record<string, unknown> }): string {
  return (authUser.user_metadata?.name as string | undefined) ?? "Você";
}

async function fetchProfile(userId: string, email: string, fallback: string): Promise<User> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, avatar_type, avatar_value")
    .eq("id", userId)
    .maybeSingle();

  return {
    id: userId,
    email,
    name: profile?.name ?? fallback,
    avatar: profile?.avatar_type
      ? ({ type: profile.avatar_type, value: profile.avatar_value } as Avatar)
      : undefined,
  };
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("already registered")) return "Já existe uma conta com esse e-mail.";
  if (lower.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (lower.includes("password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (lower.includes("unable to validate email")) return "Informe um e-mail válido.";
  if (lower.includes("email rate limit")) return "Muitas tentativas seguidas. Aguarde um instante e tente de novo.";
  return "Algo deu errado. Tente novamente.";
}
