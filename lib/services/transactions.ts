import { RowDataPacket } from "mysql2";

import pool from "@/lib/db";

export type TransactionType = "income" | "expense";

type TransactionRow = RowDataPacket & {
  id: number;
  user_id: number;
  category_id: number;
  category_name?: string;
  type: TransactionType;
  amount: number;
  memo: string | null;
  transaction_date: string;
  payment_method: string | null;
  is_fixed: 0 | 1;
  created_at?: string;
};

export async function listTransactions(
  userId: number,
  month: string,
  type?: TransactionType,
) {
  const queryParams: Array<number | string> = [userId, month];
  let typeCondition = "";

  if (type === "income" || type === "expense") {
    typeCondition = " AND t.type = ? ";
    queryParams.push(type);
  }

  const [transactions] = await pool.query<TransactionRow[]>(
    `
    SELECT
      t.id,
      t.user_id,
      t.category_id,
      c.name AS category_name,
      t.type,
      t.amount,
      t.memo,
      t.transaction_date,
      t.payment_method,
      t.is_fixed,
      t.created_at
    FROM transactions t
    INNER JOIN categories c ON c.id = t.category_id
    WHERE t.user_id = ?
      AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
      ${typeCondition}
    ORDER BY t.transaction_date DESC, t.id DESC
    `,
    queryParams,
  );

  return transactions.map((transaction) => ({
    id: transaction.id,
    userId: transaction.user_id,
    categoryId: transaction.category_id,
    categoryName: transaction.category_name ?? "",
    type: transaction.type,
    amount: Number(transaction.amount),
    memo: transaction.memo,
    transactionDate: transaction.transaction_date,
    paymentMethod: transaction.payment_method,
    isFixed: Boolean(transaction.is_fixed),
    createdAt: transaction.created_at ?? "",
  }));
}

export async function listRecentTransactions(userId: number, limit = 50) {
  const [transactions] = await pool.query<TransactionRow[]>(
    `
    SELECT
      t.id,
      t.user_id,
      t.category_id,
      c.name AS category_name,
      t.type,
      t.amount,
      t.memo,
      t.transaction_date,
      t.payment_method,
      t.is_fixed
    FROM transactions t
    INNER JOIN categories c ON c.id = t.category_id
    WHERE t.user_id = ?
    ORDER BY t.transaction_date DESC, t.id DESC
    LIMIT ?
    `,
    [userId, limit],
  );

  return transactions.map((transaction) => ({
    id: transaction.id,
    userId: transaction.user_id,
    categoryId: transaction.category_id,
    categoryName: transaction.category_name ?? "",
    type: transaction.type,
    amount: Number(transaction.amount),
    memo: transaction.memo,
    transactionDate: transaction.transaction_date,
    paymentMethod: transaction.payment_method,
    isFixed: Boolean(transaction.is_fixed),
  }));
}

export async function getTransactionById(userId: number, transactionId: number) {
  const [transactions] = await pool.query<TransactionRow[]>(
    `
    SELECT
      id,
      user_id,
      category_id,
      type,
      amount,
      memo,
      transaction_date,
      payment_method,
      is_fixed,
      created_at
    FROM transactions
    WHERE id = ? AND user_id = ?
    LIMIT 1
    `,
    [transactionId, userId],
  );

  const transaction = transactions[0];

  if (!transaction) {
    return null;
  }

  return {
    id: transaction.id,
    userId: transaction.user_id,
    categoryId: transaction.category_id,
    type: transaction.type,
    amount: Number(transaction.amount),
    memo: transaction.memo,
    transactionDate: transaction.transaction_date,
    paymentMethod: transaction.payment_method,
    isFixed: Boolean(transaction.is_fixed),
    createdAt: transaction.created_at ?? "",
  };
}
