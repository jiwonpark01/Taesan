import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";

import { comparePassword, signToken } from "@/lib/auth";
import pool from "@/lib/db";

export const runtime = "nodejs";

type LoginBody = {
  email?: string;
  password?: string;
};

type UserRow = RowDataPacket & {
  id: number;
  email: string;
  password: string;
  name: string;
  role: "user" | "admin";
};

export async function POST(request: Request) {
  const body = (await request.json()) as LoginBody;

  const email = body.email?.trim() ?? "";
  const password = body.password?.trim() ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "이메일과 비밀번호를 입력해주세요." },
      { status: 400 },
    );
  }

  try {
    const [users] = await pool.query<UserRow[]>(
      `
      SELECT id, email, password, name, role
      FROM users
      WHERE email = ?
      LIMIT 1
      `,
      [email],
    );

    if (users.length === 0) {
      return NextResponse.json(
        { message: "이메일 또는 비밀번호가 올바르지 않습니다." },
        { status: 401 },
      );
    }

    const user = users[0];
    const isMatched = await comparePassword(password, user.password);

    if (!isMatched) {
      return NextResponse.json(
        { message: "이메일 또는 비밀번호가 올바르지 않습니다." },
        { status: 401 },
      );
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        message: "로그인에 성공했습니다.",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 200 },
    );

    const cookieName = process.env.TOKEN_COOKIE_NAME || "token";

    response.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("[POST /api/auth/login]", error);

    return NextResponse.json(
      { message: "로그인 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
