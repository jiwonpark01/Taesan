import { NextRequest } from "next/server";

import { errorResponse, getMonthParam, successResponse } from "@/lib/api";
import { getDashboardSummary } from "@/lib/services/dashboard";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return errorResponse("로그인이 필요합니다.", 401);
  }

  const month = getMonthParam(request.nextUrl.searchParams.get("month"));

  try {
    const dashboard = await getDashboardSummary(user.userId, month);
    return successResponse(dashboard);
  } catch (error) {
    console.error("[GET /api/dashboard/summary]", error);
    return errorResponse("대시보드 요약 조회에 실패했습니다.", 500);
  }
}
