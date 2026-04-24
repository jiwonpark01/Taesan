import Link from "next/link";

import BrandMark from "@/components/layout/BrandMark";

export default function Home() {
  return (
    <div className="scenic-backdrop min-h-screen px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-7xl">
        <header className="soft-card flex items-center justify-between rounded-[30px] border border-white/60 px-5 py-4">
          <BrandMark />
          <div className="flex gap-3">
            <Link
              href="/login"
              className="rounded-full border border-[var(--line)] bg-white/80 px-5 py-2 text-sm font-semibold text-[var(--navy)]"
            >
              로그인
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-[var(--orange)] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              회원가입
            </Link>
          </div>
        </header>

        <main className="flex min-h-[calc(100vh-140px)] items-center justify-center">
          <section className="mx-auto max-w-4xl text-center">
            <p className="text-xs uppercase tracking-[0.34em] text-[var(--orange)]">
              TTAK GATHERED, GREATLY GROWN
            </p>
            <div className="mt-6 space-y-4">
              <p className="display-font text-3xl font-bold leading-tight text-[var(--navy)] sm:text-5xl">
                작은 기록이 쌓여
                <br />
                나만의 태산이 됩니다.
              </p>
              <p className="mx-auto max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">
                수입과 지출의 흐름을 한눈에 확인하고,
                <br className="hidden sm:block" />
                작게 새는 돈을 발견해 더 나은 소비 습관을 만들어보세요.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-[var(--navy)] px-7 py-4 text-sm font-bold !text-white transition hover:bg-[var(--navy-soft)]"
              >
                TAESAN 시작하기
              </Link>
              <Link
                href="/dashboard"
                className="rounded-full border border-[var(--line)] bg-white/80 px-7 py-4 text-sm font-bold text-[var(--navy)]"
              >
                대시보드 보기
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
