"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";

import { useApiAction } from "@/hooks/useApiAction";
import { login, signup } from "@/lib/api";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";
  const { loading, error, runAction, clearError } = useApiAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
    };

    await runAction(async () => {
      if (isLogin) {
        await login(payload);
        router.push("/dashboard");
        router.refresh();
        return true;
      }

      await signup(payload);
      router.push("/login");
      return true;
    });
  }

  return (
    <form onSubmit={handleSubmit} className="soft-card rounded-[32px] border border-white/60 p-6 sm:p-8">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-[var(--orange)]">
          {isLogin ? "Welcome Back" : "Build Your Mountain"}
        </p>
        <h1 className="display-font mt-3 text-3xl font-bold text-[var(--navy)]">
          {isLogin ? "다시 들어와 이번 흐름을 확인해보세요" : "작은 기록을 모아 태산을 시작해보세요"}
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          {isLogin
            ? "이번 달 수입과 지출 흐름을 바로 확인할 수 있도록 계정에 로그인해주세요."
            : "간단한 가입만 마치면 수입과 지출의 흐름을 한눈에 살펴볼 수 있어요."}
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {!isLogin ? (
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--navy)]">이름</span>
            <input
              name="name"
              required
              className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
              placeholder="홍길동"
            />
          </label>
        ) : null}

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-[var(--navy)]">이메일</span>
          <input
            name="email"
            type="email"
            required
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
            placeholder="taesan@example.com"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-[var(--navy)]">비밀번호</span>
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
            placeholder="6자 이상 입력"
          />
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-[var(--orange)]/12 px-4 py-3 text-sm font-medium text-[var(--orange)]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full rounded-full bg-[var(--navy)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--navy-soft)] disabled:opacity-60"
      >
        {loading ? "처리 중..." : isLogin ? "로그인" : "회원가입"}
      </button>

      <p className="mt-5 text-sm text-[var(--muted)]">
        {isLogin ? "아직 계정이 없나요?" : "이미 계정이 있나요?"}{" "}
        <Link
          href={isLogin ? "/signup" : "/login"}
          className="font-bold text-[var(--orange)] underline underline-offset-4"
        >
          {isLogin ? "회원가입" : "로그인"}
        </Link>
      </p>
    </form>
  );
}
