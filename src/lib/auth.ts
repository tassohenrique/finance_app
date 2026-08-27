import { Avatar, User } from "@/types";

// AVISO: autenticação 100% local (localStorage), sem servidor.
// Serve para separar dados por usuário e estudar o fluxo de login,
// mas não tem o nível de segurança de um backend real (sem salt por
// usuário, sem rate limiting, sem rotação de sessão). Não use com
// dados sensíveis de verdade em produção sem um backend adequado.

const USERS_KEY = "financas:users";
const SESSION_KEY = "financas:session";

interface StoredUser extends User {
  passwordHash: string;
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  avatar?: Avatar
): Promise<{ user: User } | { error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();

  if (users.some((u) => u.email === normalizedEmail)) {
    return { error: "Já existe uma conta com esse e-mail." };
  }

  const passwordHash = await hashPassword(password);
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    avatar,
  };

  saveUsers([...users, user]);
  localStorage.setItem(SESSION_KEY, user.id);

  return { user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar } };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User } | { error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  const found = users.find((u) => u.email === normalizedEmail);

  if (!found) return { error: "E-mail ou senha incorretos." };

  const passwordHash = await hashPassword(password);
  if (passwordHash !== found.passwordHash) {
    return { error: "E-mail ou senha incorretos." };
  }

  localStorage.setItem(SESSION_KEY, found.id);
  return { user: { id: found.id, name: found.name, email: found.email, avatar: found.avatar } };
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): User | null {
  const sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) return null;

  const users = getUsers();
  const found = users.find((u) => u.id === sessionId);
  if (!found) return null;

  return { id: found.id, name: found.name, email: found.email, avatar: found.avatar };
}
