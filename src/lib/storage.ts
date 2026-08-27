import { Transaction } from "@/types";

function storageKey(userId: string) {
  return `financas:transactions:${userId}`;
}

export function loadTransactions(userId: string): Transaction[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return seedData();
    return JSON.parse(raw) as Transaction[];
  } catch {
    return seedData();
  }
}

export function saveTransactions(userId: string, transactions: Transaction[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(transactions));
}

// Dados iniciais apenas para demonstrar a interface no primeiro acesso do usuário.
function seedData(): Transaction[] {
  const today = new Date();
  const iso = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - offsetDays);
    return d.toISOString().slice(0, 10);
  };

  return [
    { id: crypto.randomUUID(), description: "Salário", amount: 6200, type: "receita", date: iso(3), category: "Outros" },
    { id: crypto.randomUUID(), description: "Aluguel", amount: 1450, type: "despesa", date: iso(2), category: "Custo Fixo" },
    { id: crypto.randomUUID(), description: "Supermercado", amount: 480.32, type: "despesa", date: iso(1), category: "Mercado" },
    { id: crypto.randomUUID(), description: "Gasolina", amount: 210, type: "despesa", date: iso(4), category: "Gasolina / Transporte" },
    { id: crypto.randomUUID(), description: "Ração e petiscos", amount: 95.5, type: "despesa", date: iso(5), category: "Pets" },
    { id: crypto.randomUUID(), description: "Cinema", amount: 68, type: "despesa", date: iso(6), category: "Lazer" },
  ];
}
