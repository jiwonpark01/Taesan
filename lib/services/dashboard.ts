import { RowDataPacket } from "mysql2";

import pool from "@/lib/db";

type TotalsRow = RowDataPacket & {
  total_income: number | null;
  total_expense: number | null;
  fixed_expense: number | null;
};

type CategorySpendRow = RowDataPacket & {
  category_id: number;
  category_name: string;
  total_amount: number;
};

export function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export async function getDashboardSummary(userId: number, month: string) {
  const [totalsRows] = await pool.query<TotalsRow[]>(
    `
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS total_expense,
      COALESCE(SUM(CASE WHEN type = 'expense' AND is_fixed = TRUE THEN amount END), 0) AS fixed_expense
    FROM transactions
    WHERE user_id = ?
      AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
    `,
    [userId, month],
  );

  const [categoryRows] = await pool.query<CategorySpendRow[]>(
    `
    SELECT
      c.id AS category_id,
      c.name AS category_name,
      SUM(t.amount) AS total_amount
    FROM transactions t
    INNER JOIN categories c ON c.id = t.category_id
    WHERE t.user_id = ?
      AND t.type = 'expense'
      AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
    GROUP BY c.id, c.name
    ORDER BY total_amount DESC
    LIMIT 5
    `,
    [userId, month],
  );

  const totals = totalsRows[0] ?? {
    total_income: 0,
    total_expense: 0,
    fixed_expense: 0,
  };

  const totalIncome = Number(totals.total_income ?? 0);
  const totalExpense = Number(totals.total_expense ?? 0);
  const fixedExpense = Number(totals.fixed_expense ?? 0);

  return {
    month,
    summary: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      fixedExpense,
    },
    topCategories: categoryRows.map((row) => ({
      categoryId: row.category_id,
      categoryName: row.category_name,
      totalAmount: Number(row.total_amount),
      percentage: totalExpense > 0 ? Math.round((Number(row.total_amount) / totalExpense) * 100) : 0,
    })),
  };
}
