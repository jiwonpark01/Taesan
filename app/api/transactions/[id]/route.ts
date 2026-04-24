import { ResultSetHeader } from "mysql2";
import { NextRequest } from "next/server";

import { errorResponse, safeJson, successResponse } from "@/lib/api";
import pool from "@/lib/db";
import { getTransactionById, TransactionType } from "@/lib/services/transactions";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";

type UpdateTransactionBody = {
  categoryId?: number;
  type?: TransactionType;
  amount?: number;
  memo?: string;
  transactionDate?: string;
  paymentMethod?: string;
  isFixed?: boolean;
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const transactionId = Number(id);
  const user = await getSessionUser();

  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    return errorResponse("거래 ID가 올바르지 않습니다.");
  }

  if (!user) {
    return errorResponse("로그인이 필요합니다.", 401);
  }

  try {
    const transaction = await getTransactionById(user.userId, transactionId);

    if (!transaction) {
      return errorResponse("거래 내역을 찾을 수 없습니다.", 404);
    }

    return successResponse({ transaction });
  } catch (error) {
    console.error("[GET /api/transactions/:id]", error);
    return errorResponse("거래 상세 조회에 실패했습니다.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const transactionId = Number(id);
  const body = await safeJson<UpdateTransactionBody>(request);
  const user = await getSessionUser();

  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    return errorResponse("거래 ID가 올바르지 않습니다.");
  }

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
      UPDATE transactions
      SET
        category_id = ?,
        type = ?,
        amount = ?,
        memo = ?,
        transaction_date = ?,
        payment_method = ?,
        is_fixed = ?
      WHERE id = ? AND user_id = ?
      `,
      [
        categoryId,
        type,
        amount,
        memo,
        transactionDate,
        paymentMethod,
        isFixed,
        transactionId,
        user.userId,
      ],
    );

    if (result.affectedRows === 0) {
      return errorResponse("수정할 거래 내역을 찾을 수 없습니다.", 404);
    }

    return successResponse({
      message: "거래가 수정되었습니다.",
    });
  } catch (error) {
    console.error("[PATCH /api/transactions/:id]", error);
    return errorResponse("거래 수정에 실패했습니다.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const transactionId = Number(id);
  const user = await getSessionUser();

  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    return errorResponse("거래 ID가 올바르지 않습니다.");
  }

  if (!user) {
    return errorResponse("로그인이 필요합니다.", 401);
  }

  try {
    const [result] = await pool.execute<ResultSetHeader>(
      `
      DELETE FROM transactions
      WHERE id = ? AND user_id = ?
      `,
      [transactionId, user.userId],
    );

    if (result.affectedRows === 0) {
      return errorResponse("삭제할 거래 내역을 찾을 수 없습니다.", 404);
    }

    return successResponse({
      message: "거래가 삭제되었습니다.",
    });
  } catch (error) {
    console.error("[DELETE /api/transactions/:id]", error);
    return errorResponse("거래 삭제에 실패했습니다.", 500);
  }
}
