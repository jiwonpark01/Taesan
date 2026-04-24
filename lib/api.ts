import { NextResponse } from "next/server";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type ApiError = {
  message?: string;
};

export type AuthPayload = {
  name?: string;
  email: string;
  password: string;
};

export type TransactionPayload = {
  type: "income" | "expense";
  categoryId: number;
  amount: number;
  transactionDate: string;
  paymentMethod?: string;
  memo?: string;
  isFixed?: boolean;
};

async function request<T>(url: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);

  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await response.json().catch(() => null)) as T | ApiError | null;

  if (!response.ok) {
    throw new Error((data as ApiError | null)?.message || "요청을 처리하는 중 문제가 발생했습니다.");
  }

  return data as T;
}

export function login(payload: AuthPayload) {
  return request<{ message: string; user: unknown }>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function signup(payload: AuthPayload) {
  return request<{ message: string; user: unknown }>("/api/auth/signup", {
    method: "POST",
    body: payload,
  });
}

export function logout() {
  return request<{ message: string }>("/api/auth/logout", {
    method: "POST",
  });
}

export function createTransaction(payload: TransactionPayload) {
  return request<{ message: string; transactionId: number }>("/api/transactions", {
    method: "POST",
    body: payload,
  });
}

export function updateTransaction(transactionId: number, payload: TransactionPayload) {
  return request<{ message: string }>(`/api/transactions/${transactionId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteTransaction(transactionId: number) {
  return request<{ message: string }>(`/api/transactions/${transactionId}`, {
    method: "DELETE",
  });
}

export function successResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function safeJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function getMonthParam(value: string | null) {
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    return value;
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}
