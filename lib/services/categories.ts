import { RowDataPacket } from "mysql2";

import pool from "@/lib/db";

export type Category = {
  id: number;
  name: string;
  type: "income" | "expense";
  createdAt?: string;
};

type CategoryRow = RowDataPacket & {
  id: number;
  name: string;
  type: "income" | "expense";
  created_at: string;
};

export async function listCategories() {
  const [categories] = await pool.query<CategoryRow[]>(
    `
    SELECT id, name, type, created_at
    FROM categories
    ORDER BY FIELD(type, 'expense', 'income'), name ASC
    `,
  );

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    type: category.type,
    createdAt: category.created_at,
  }));
}
