import { RowDataPacket } from "mysql2";

import pool from "@/lib/db";

type StatsRow = RowDataPacket & {
  transaction_count: number;
  total_income: number | null;
  total_expense: number | null;
};

export async function getUserStats(userId: number) {
  const [statsRows] = await pool.query<StatsRow[]>(
    `
    SELECT
      COUNT(*) AS transaction_count,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS total_expense
    FROM transactions
    WHERE user_id = ?
    `,
    [userId],
  );

  const stats = statsRows[0] || {
    transaction_count: 0,
    total_income: 0,
    total_expense: 0,
  };

  return {
    transactionCount: Number(stats.transaction_count || 0),
    totalIncome: Number(stats.total_income || 0),
    totalExpense: Number(stats.total_expense || 0),
  };
}
