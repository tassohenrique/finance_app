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
import { Category, RecurringTemplate, Transaction, User } from "@/types";
import { loadTransactions, saveTransactions } from "@/lib/storage";
import { loadTemplates, saveTemplates, generateDueTransactions } from "@/lib/recurring";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import { applyTheme, getInitialTheme, Theme } from "@/lib/theme";
import { monthKey } from "@/lib/utils";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [theme, setTheme] = useState<Theme>("light");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringTemplates, setRecurringTemplates] = useState<RecurringTemplate[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | "todos">("todos");
  const [selectedCategory, setSelectedCategory] = useState<Category | "todas">("todas");

  useEffect(() => {
    const initialTheme = getInitialTheme();
    setTheme(initialTheme);
    applyTheme(initialTheme);

    setUser(getCurrentUser());
    setCheckingSession(false);
  }, []);

  // Carrega os dados do usuário e gera automaticamente os lançamentos
  // recorrentes que ainda faltam até o mês atual (ex.: aluguel).
  useEffect(() => {
    if (!user) {
      setDataLoaded(false);
      return;
    }

    const loadedTransactions = loadTransactions(user.id);
    const loadedTemplates = loadTemplates(user.id);
    const due = generateDueTransactions(
      loadedTemplates,
      loadedTransactions,
      new Date().toISOString().slice(0, 10)
    );

    setTransactions(due.length > 0 ? [...due, ...loadedTransactions] : loadedTransactions);
    setRecurringTemplates(loadedTemplates);
    setDataLoaded(true);
  }, [user]);

  useEffect(() => {
    if (user && dataLoaded) saveTransactions(user.id, transactions);
  }, [user, dataLoaded, transactions]);

  useEffect(() => {
    if (user && dataLoaded) saveTemplates(user.id, recurringTemplates);
  }, [user, dataLoaded, recurringTemplates]);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  function handleLogout() {
    logoutUser();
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

  function handleSubmit(
    data: Omit<Transaction, "id" | "recurringId">,
    editingId?: string,
    makeRecurring?: boolean
  ) {
    if (editingId) {
      // Preserva o recurringId original (se houver) — editar uma ocorrência
      // não altera o template, só aquele lançamento específico.
      setTransactions((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...data } : t)));
      return;
    }

    if (makeRecurring) {
      const template: RecurringTemplate = {
        id: crypto.randomUUID(),
        description: data.description,
        amount: data.amount,
        type: data.type,
        category: data.category,
        dayOfMonth: Number(data.date.split("-")[2]),
        startMonth: monthKey(data.date),
        active: true,
      };

      const newTemplates = [...recurringTemplates, template];
      setRecurringTemplates(newTemplates);

      // Gera de imediato todos os meses devidos, incluindo o que o usuário
      // acabou de lançar (evita duplicar o próprio lançamento digitado).
      const due = generateDueTransactions([template], transactions, new Date().toISOString().slice(0, 10));
      setTransactions((prev) => [...due, ...prev]);
      return;
    }

    setTransactions((prev) => [{ ...data, id: crypto.randomUUID() }, ...prev]);
  }

  function handleEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setFormOpen(true);
  }

  function handleDelete(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function handleStopRecurring(recurringId: string) {
    setRecurringTemplates((prev) =>
      prev.map((tpl) => (tpl.id === recurringId ? { ...tpl, active: false } : tpl))
    );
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
            <Avatar avatar={user.avatar} name={user.name} size="md" />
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
    </div>
  );
}
