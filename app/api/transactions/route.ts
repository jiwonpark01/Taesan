import { ResultSetHeader } from "mysql2";
import { NextRequest } from "next/server";

import { errorResponse, getMonthParam, safeJson, successResponse } from "@/lib/api";
import pool from "@/lib/db";
import { listTransactions, TransactionType } from "@/lib/services/transactions";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";

type TransactionBody = {
  categoryId?: number;
  type?: TransactionType;
  amount?: number;
  memo?: string;
  transactionDate?: string;
  paymentMethod?: string;
  isFixed?: boolean;
};

export async function GET(request: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return errorResponse("로그인이 필요합니다.", 401);
  }

  const month = getMonthParam(request.nextUrl.searchParams.get("month"));
  const typeParam = request.nextUrl.searchParams.get("type");
  const type = typeParam === "income" || typeParam === "expense" ? typeParam : undefined;

  try {
    const transactions = await listTransactions(user.userId, month, type);
    return successResponse({ month, transactions });
  } catch (error) {
    console.error("[GET /api/transactions]", error);
    return errorResponse("거래 내역 조회에 실패했습니다.", 500);
  }
}

export async function POST(request: Request) {
  const body = await safeJson<TransactionBody>(request);
  const user = await getSessionUser();

  if (!body) {
    return errorResponse("요청 본문이 올바른 JSON 형식이 아닙니다.");
  }

  if (!user) {
    return errorResponse("로그인이 필요합니다.", 401);
  }

  const categoryId = Number(body.categoryId);
  const amount = Number(body.amount);
  const type = body.type;
  const transactionDate = body.transactionDate?.trim() ?? "";
  const memo = body.memo?.trim() ?? null;
  const paymentMethod = body.paymentMethod?.trim() ?? null;
  const isFixed = Boolean(body.isFixed);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return errorResponse("categoryId가 올바르지 않습니다.");
  }

  if (type !== "income" && type !== "expense") {
    return errorResponse("type은 income 또는 expense여야 합니다.");
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    return errorResponse("amount는 0보다 큰 정수여야 합니다.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
    return errorResponse("transactionDate는 YYYY-MM-DD 형식이어야 합니다.");
  }

  try {
    const [result] = await pool.execute<ResultSetHeader>(
      `
      INSERT INTO transactions (
        user_id,
        category_id,
        type,
        amount,
        memo,
        transaction_date,
        payment_method,
        is_fixed
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        user.userId,
        categoryId,
        type,
        amount,
        memo,
        transactionDate,
        paymentMethod,
        isFixed,
      ],
    );

    return successResponse(
      {
        message: "거래가 등록되었습니다.",
        transactionId: result.insertId,
      },
      201,
    );
  } catch (error) {
    console.error("[POST /api/transactions]", error);
    return errorResponse("거래 등록에 실패했습니다.", 500);
  }
}
