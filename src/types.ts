export type TransactionType = "receita" | "despesa";

export type Category =
  | "Custo Fixo"
  | "Lazer"
  | "Gasolina / Transporte"
  | "Mercado"
  | "Compras"
  | "Pets"
  | "Outros";

export const CATEGORIES: Category[] = [
  "Custo Fixo",
  "Lazer",
  "Gasolina / Transporte",
  "Mercado",
  "Compras",
  "Pets",
  "Outros",
];

export type Avatar =
  | { type: "photo"; value: string } // data URL
  | { type: "preset"; value: string }; // id de um avatar em lib/avatars.ts

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: Avatar;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number; // sempre positivo; o sinal é definido por `type`
  type: TransactionType;
  date: string; // ISO yyyy-mm-dd
  category: Category;
  /** presente quando o lançamento foi gerado por uma despesa/receita recorrente */
  recurringId?: string;
}

export interface RecurringTemplate {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  dayOfMonth: number; // 1–31
  startMonth: string; // yyyy-mm — primeiro mês em que deve aparecer
  active: boolean;
}
