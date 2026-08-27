import { useEffect, useMemo, useState } from "react";
import { LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import { Filters } from "@/components/Filters";
import { CategoryChart } from "@/components/CategoryChart";
import { AuthScreen } from "@/components/AuthScreen";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProfileEditDialog } from "@/components/ProfileEditDialog";
import { Category, RecurringTemplate, Transaction, User } from "@/types";
import {
  loadTransactions,
  insertTransaction,
  insertTransactions,
  updateTransaction,
  deleteTransaction,
} from "@/lib/storage";
import { loadTemplates, insertTemplate, deactivateTemplate, generateDueTransactions } from "@/lib/recurring";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { applyTheme, getInitialTheme, Theme } from "@/lib/theme";
import { monthKey } from "@/lib/utils";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [theme, setTheme] = useState<Theme>("light");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringTemplates, setRecurringTemplates] = useState<RecurringTemplate[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | "todos">("todos");
  const [selectedCategory, setSelectedCategory] = useState<Category | "todas">("todas");

  useEffect(() => {
    const initialTheme = getInitialTheme();
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  // Sessão real via Supabase Auth — persiste no navegador e é validada
  // pelo servidor, não algo que a gente controla manualmente.
  useEffect(() => {
    getCurrentUser().then((u) => {
      setUser(u);
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setTransactions([]);
        setRecurringTemplates([]);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Carrega transações e recorrências do banco, e gera automaticamente os
  // meses de recorrência que ainda faltam (ex.: aluguel de meses parados).
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingData(true);

    (async () => {
      const [loadedTransactions, loadedTemplates] = await Promise.all([
        loadTransactions(user.id),
        loadTemplates(user.id),
      ]);
      if (cancelled) return;

      const due = generateDueTransactions(
        loadedTemplates,
        loadedTransactions,
        new Date().toISOString().slice(0, 10)
      );

      let finalTransactions = loadedTransactions;
      if (due.length > 0) {
        const created = await insertTransactions(user.id, due);
        finalTransactions = [...created, ...loadedTransactions];
      }
      if (cancelled) return;

      setTransactions(finalTransactions);
      setRecurringTemplates(loadedTemplates);
      setLoadingData(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  async function handleLogout() {
    await logoutUser();
    setUser(null);
    setTransactions([]);
    setRecurringTemplates([]);
  }

  const months = useMemo(() => {
    const map = new Map<string, string>();
    transactions.forEach((t) => {
      const key = monthKey(t.date);
      if (!map.has(key)) {
        const label = new Date(t.date + "T00:00:00").toLocaleDateString("pt-BR", {
          month: "long",
          year: "numeric",
        });
        map.set(key, label.charAt(0).toUpperCase() + label.slice(1));
      }
    });
    return Array.from(map, ([key, label]) => ({ key, label })).sort((a, b) =>
      b.key.localeCompare(a.key)
    );
  }, [transactions]);

  const monthFiltered = useMemo(
    () => transactions.filter((t) => selectedMonth === "todos" || monthKey(t.date) === selectedMonth),
    [transactions, selectedMonth]
  );

  const filtered = useMemo(() => {
    return monthFiltered
      .filter((t) => selectedCategory === "todas" || t.category === selectedCategory)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthFiltered, selectedCategory]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, t) => {
        if (t.type === "receita") acc.income += t.amount;
        else acc.expense += t.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filtered]);

  async function handleSubmit(
    data: Omit<Transaction, "id" | "recurringId">,
    editingId?: string,
    makeRecurring?: boolean
  ) {
    if (!user) return;

    if (editingId) {
      const ok = await updateTransaction(editingId, data);
      if (ok) {
        setTransactions((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...data } : t)));
      }
      return;
    }

    if (makeRecurring) {
      const template = await insertTemplate(user.id, {
        description: data.description,
        amount: data.amount,
        type: data.type,
        category: data.category,
        dayOfMonth: Number(data.date.split("-")[2]),
        startMonth: monthKey(data.date),
        active: true,
      });
      if (!template) return;

      setRecurringTemplates((prev) => [...prev, template]);

      const due = generateDueTransactions([template], transactions, new Date().toISOString().slice(0, 10));
      const created = await insertTransactions(user.id, due);
      setTransactions((prev) => [...created, ...prev]);
      return;
    }

    const created = await insertTransaction(user.id, data);
    if (created) setTransactions((prev) => [created, ...prev]);
  }

  function handleEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setFormOpen(true);
  }

  async function handleDelete(id: string) {
    const ok = await deleteTransaction(id);
    if (ok) setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleStopRecurring(recurringId: string) {
    const ok = await deactivateTemplate(recurringId);
    if (ok) {
      setRecurringTemplates((prev) =>
        prev.map((tpl) => (tpl.id === recurringId ? { ...tpl, active: false } : tpl))
      );
    }
  }

  function handleNewClick() {
    setEditingTransaction(null);
    setFormOpen(true);
  }

  if (checkingSession) return null;

  if (!user) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setProfileOpen(true)}
              aria-label="Editar perfil"
              className="rounded-full transition-shadow focus-ring hover:ring-2 hover:ring-border"
            >
              <Avatar avatar={user.avatar} name={user.name} size="md" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-ink">Finanças</h1>
              <p className="text-sm text-muted">Olá, {user.name.split(" ")[0]}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sair">
              <LogOut size={17} />
            </Button>
            <Button onClick={handleNewClick}>
              <Plus size={16} />
              Nova transação
            </Button>
          </div>
        </header>

        {loadingData ? (
          <p className="py-16 text-center text-sm text-muted">Carregando seus dados...</p>
        ) : (
          <>
            <section className="mb-8">
              <SummaryCards totalIncome={totals.income} totalExpense={totals.expense} />
            </section>

            <section className="mb-8">
              <CategoryChart transactions={monthFiltered} />
            </section>

            <section className="mb-5">
              <Filters
                months={months}
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            </section>

            <section>
              <TransactionList
                transactions={filtered}
                onDelete={handleDelete}
                onEdit={handleEdit}
                onStopRecurring={handleStopRecurring}
              />
            </section>
          </>
        )}
      </div>

      <TransactionForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingTransaction(null);
        }}
        onSubmit={handleSubmit}
        editingTransaction={editingTransaction}
      />

      <ProfileEditDialog open={profileOpen} onOpenChange={setProfileOpen} user={user} onUpdated={setUser} />
    </div>
  );
}
