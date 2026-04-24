import Link from "next/link";
import { redirect } from "next/navigation";

import CategoryBreakdown from "@/components/dashboard/CategoryBreakdown";
import SummaryCard from "@/components/dashboard/SummaryCard";
import AppShell from "@/components/layout/AppShell";
import SectionCard from "@/components/ui/SectionCard";
import { formatCurrency } from "@/lib/format";
import { getCurrentMonth, getDashboardSummary } from "@/lib/services/dashboard";
import { getSessionUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const dashboard = await getDashboardSummary(user.userId, getCurrentMonth());

  return (
    <AppShell
      currentPath="/dashboard"
      user={{ name: user.name, email: user.email }}
      title="이번 달 돈의 흐름을 읽어보세요"
      description="이번 달 수입과 지출, 카테고리별 소비 비율을 빠르게 확인하고 현재 흐름을 정리해보세요."
      actions={
        <Link
          href="/transactions/new"
          className="rounded-full bg-[var(--orange)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
        >
          새 거래 입력
        </Link>
      }
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Income"
          value={formatCurrency(dashboard.summary.totalIncome)}
          tone="navy"
          hint="이번 달 전체 수입"
        />
        <SummaryCard
          label="Total Expense"
          value={formatCurrency(dashboard.summary.totalExpense)}
          tone="orange"
          hint="이번 달 전체 지출"
        />
        <SummaryCard
          label="Balance"
          value={formatCurrency(dashboard.summary.balance)}
          tone="sage"
          hint="수입에서 지출을 제외한 금액"
        />
        <SummaryCard
          label="Fixed Expense"
          value={formatCurrency(dashboard.summary.fixedExpense)}
          tone="navy"
          hint="월세, 구독 등 반복되는 비용"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard
          title="카테고리별 지출 비율"
          description="어떤 항목에 가장 많이 쓰고 있는지 확인하고 불필요한 지출을 찾아보세요."
        >
          <CategoryBreakdown items={dashboard.topCategories} />
        </SectionCard>

        <SectionCard
          title="TAESAN 인사이트"
          description="이번 달 소비 흐름에서 바로 확인할 수 있는 요약입니다."
        >
          <div className="grid gap-4">
            <div className="rounded-[24px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm text-[var(--muted)]">가장 큰 지출 카테고리</p>
              <p className="mt-3 text-xl font-bold text-[var(--navy)]">
                {dashboard.topCategories[0]
                  ? `${dashboard.topCategories[0].categoryName} ${dashboard.topCategories[0].percentage}%`
                  : "아직 거래가 없습니다"}
              </p>
            </div>
            <div className="rounded-[24px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm text-[var(--muted)]">지출 대비 고정비</p>
              <p className="mt-3 text-xl font-bold text-[var(--navy)]">
                {dashboard.summary.totalExpense > 0
                  ? `${Math.round((dashboard.summary.fixedExpense / dashboard.summary.totalExpense) * 100)}%`
                  : "0%"}
              </p>
            </div>
            <div className="rounded-[24px] bg-[var(--orange)]/12 p-5 text-sm leading-7 text-[var(--foreground)]">
              자주 발생하는 소액 지출을 줄이면 체감 저축이 더 빠르게 쌓일 수 있습니다.
            </div>
          </div>
        </SectionCard>
      </section>
    </AppShell>
  );
}
