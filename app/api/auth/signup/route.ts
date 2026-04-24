import { NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2";

import { hashPassword } from "@/lib/auth";
import pool from "@/lib/db";

export const runtime = "nodejs";

type SignupBody = {
  name?: string;
  email?: string;
  password?: string;
};

type UserRow = RowDataPacket & {
  id: number;
};

export async function POST(request: Request) {
  const body = (await request.json()) as SignupBody;

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const password = body.password?.trim() ?? "";

  if (!name || !email || !password) {
    return NextResponse.json(
      { message: "이름, 이메일, 비밀번호를 모두 입력해주세요." },
      { status: 400 },
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { message: "비밀번호는 6자 이상이어야 합니다." },
      { status: 400 },
    );
  }

  try {
    const [existingUsers] = await pool.query<UserRow[]>(
      `
      SELECT id
      FROM users
      WHERE email = ?
      LIMIT 1
      `,
      [email],
    );

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { message: "이미 사용 중인 이메일입니다." },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);

    const [result] = await pool.execute<ResultSetHeader>(
      `
      INSERT INTO users (email, password, name, role)
      VALUES (?, ?, ?, 'user')
      `,
      [email, passwordHash, name],
    );

    return NextResponse.json(
      {
        message: "회원가입이 완료되었습니다.",
        user: {
          id: result.insertId,
          email,
          name,
          role: "user",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/auth/signup]", error);

    return NextResponse.json(
      { message: "회원가입 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
