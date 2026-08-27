import { supabase } from "@/lib/supabase";
import { Category, Transaction, TransactionType } from "@/types";

interface TransactionRow {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  category: Category;
  recurring_id: string | null;
}

function fromRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    description: row.description,
    amount: Number(row.amount),
    type: row.type,
    date: row.date,
    category: row.category,
    recurringId: row.recurring_id ?? undefined,
  };
}

export async function loadTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) {
    console.error("Erro ao carregar transações:", error.message);
    return [];
  }
  return (data as TransactionRow[]).map(fromRow);
}

export async function insertTransaction(
  userId: string,
  t: Omit<Transaction, "id">
): Promise<Transaction | null> {
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      user_id: userId,
      description: t.description,
      amount: t.amount,
      type: t.type,
      date: t.date,
      category: t.category,
      recurring_id: t.recurringId ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("Erro ao criar transação:", error.message);
    return null;
  }
  return fromRow(data as TransactionRow);
}

/** Insere várias transações de uma vez (usado ao gerar meses de recorrência). */
export async function insertTransactions(
  userId: string,
  items: Omit<Transaction, "id">[]
): Promise<Transaction[]> {
  if (items.length === 0) return [];

  const { data, error } = await supabase
    .from("transactions")
    .insert(
      items.map((t) => ({
        user_id: userId,
        description: t.description,
        amount: t.amount,
        type: t.type,
        date: t.date,
        category: t.category,
        recurring_id: t.recurringId ?? null,
      }))
    )
    .select();

  if (error) {
    console.error("Erro ao gerar lançamentos recorrentes:", error.message);
    return [];
  }
  return (data as TransactionRow[]).map(fromRow);
}

export async function updateTransaction(
  id: string,
  patch: Omit<Transaction, "id" | "recurringId">
): Promise<boolean> {
  const { error } = await supabase
    .from("transactions")
    .update({
      description: patch.description,
      amount: patch.amount,
      type: patch.type,
      date: patch.date,
      category: patch.category,
    })
    .eq("id", id);

  if (error) {
    console.error("Erro ao atualizar transação:", error.message);
    return false;
  }
  return true;
}

export async function deleteTransaction(id: string): Promise<boolean> {
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) {
    console.error("Erro ao excluir transação:", error.message);
    return false;
  }
  return true;
}
