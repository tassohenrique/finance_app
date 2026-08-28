import { FormEvent, useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { categoriesFor, Category, Transaction, TransactionType } from "@/types";
import { cn } from "@/lib/utils";

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Transaction, "id" | "recurringId">, editingId?: string, makeRecurring?: boolean) => void;
  /** Quando presente, o formulário abre em modo de edição pré-preenchido. */
  editingTransaction?: Transaction | null;
}

const today = () => new Date().toISOString().slice(0, 10);

const emptyState = {
  type: "despesa" as TransactionType,
  description: "",
  amount: "",
  date: today(),
  category: "Mercado" as Category,
};

export function TransactionForm({
  open,
  onOpenChange,
  onSubmit,
  editingTransaction,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(emptyState.type);
  const [description, setDescription] = useState(emptyState.description);
  const [amount, setAmount] = useState(emptyState.amount);
  const [date, setDate] = useState(emptyState.date);
  const [category, setCategory] = useState<Category>(emptyState.category);
  const [recurring, setRecurring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(editingTransaction);
  const availableCategories = categoriesFor(type);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    const nextCategories = categoriesFor(nextType);
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
  }

  useEffect(() => {
    if (open && editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setAmount(String(editingTransaction.amount).replace(".", ","));
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
    } else if (open && !editingTransaction) {
      reset();
    }
  }, [open, editingTransaction]);

  function reset() {
    setType(emptyState.type);
    setDescription(emptyState.description);
    setAmount(emptyState.amount);
    setDate(today());
    setCategory(emptyState.category);
    setRecurring(false);
    setError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount.replace(",", "."));

    if (!description.trim()) {
      setError("Informe uma descrição.");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError("Informe um valor válido, maior que zero.");
      return;
    }

    onSubmit(
      { description: description.trim(), amount: numericAmount, type, date, category },
      editingTransaction?.id,
      recurring
    );

    reset();
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
      title={isEditing ? "Editar transação" : "Nova transação"}
      description={
        isEditing
          ? "Atualize os dados do lançamento."
          : "Registre uma receita ou despesa do período."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTypeChange("receita")}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-ring",
              type === "receita"
                ? "border-income bg-income-soft text-income"
                : "border-border text-muted hover:bg-subtle"
            )}
          >
            Receita
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("despesa")}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-ring",
              type === "despesa"
                ? "border-expense bg-expense-soft text-expense"
                : "border-border text-muted hover:bg-subtle"
            )}
          >
            Despesa
          </button>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Descrição</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: Supermercado, Salário, Uber..."
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Valor</label>
            <Input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Data</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-ink">Categoria</label>
          <div className="flex flex-wrap gap-2">
            {availableCategories.map((c) => (
              <Chip key={c} type="button" active={category === c} onClick={() => setCategory(c)}>
                {c}
              </Chip>
            ))}
          </div>
        </div>

        {!isEditing && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-subtle/60 p-3">
            <input
              type="checkbox"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-ink"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Repetir todo mês</span>
              <span className="block text-xs text-muted">
                Ideal para aluguel, assinaturas e outras contas fixas — lança este
                mesmo valor automaticamente todo mês, até você parar a repetição.
              </span>
            </span>
          </label>
        )}

        {error && <p className="text-sm text-expense">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit">{isEditing ? "Salvar alterações" : "Adicionar"}</Button>
        </div>
      </form>
    </Dialog>
  );
}
