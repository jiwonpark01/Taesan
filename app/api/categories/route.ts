import { ResultSetHeader } from "mysql2";

import { errorResponse, safeJson, successResponse } from "@/lib/api";
import pool from "@/lib/db";
import { listCategories } from "@/lib/services/categories";

export const runtime = "nodejs";

type CategoryType = "income" | "expense";

type CategoryBody = {
  name?: string;
  type?: CategoryType;
};

export async function GET() {
  try {
    const categories = await listCategories();
    return successResponse({ categories });
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return errorResponse("카테고리 목록 조회에 실패했습니다.", 500);
  }
}

export async function POST(request: Request) {
  const body = await safeJson<CategoryBody>(request);

  if (!body) {
    return errorResponse("요청 본문이 올바른 JSON 형식이 아닙니다.");
  }

  const name = body.name?.trim() ?? "";
  const type = body.type;

  if (!name || (type !== "income" && type !== "expense")) {
    return errorResponse("카테고리 이름과 타입을 정확히 입력해주세요.");
  }

  try {
    const [result] = await pool.execute<ResultSetHeader>(
      `
      INSERT INTO categories (name, type)
      VALUES (?, ?)
      `,
      [name, type],
    );

    return successResponse(
      {
        message: "카테고리가 등록되었습니다.",
        category: {
          id: result.insertId,
          name,
          type,
        },
      },
      201,
    );
  } catch (error) {
    console.error("[POST /api/categories]", error);
    return errorResponse("카테고리 등록에 실패했습니다.", 500);
  }
}
