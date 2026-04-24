import { redirect } from "next/navigation";

import AppShell from "@/components/layout/AppShell";
import SectionCard from "@/components/ui/SectionCard";
import { formatCurrency } from "@/lib/format";
import { getUserStats } from "@/lib/services/user";
import { getSessionUser } from "@/lib/session";

export default async function MyPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const stats = await getUserStats(user.userId);

  return (
    <AppShell
      currentPath="/mypage"
      user={{ name: user.name, email: user.email }}
      title="마이페이지"
      description="내 계정 정보와 지금까지 쌓인 기록 현황을 간단하게 확인할 수 있습니다."
    >
      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <SectionCard title="계정 정보" description="현재 로그인한 사용자의 기본 정보입니다.">
          <div className="space-y-4">
            <div className="rounded-[24px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm text-[var(--muted)]">이름</p>
              <p className="mt-2 text-2xl font-bold text-[var(--navy)]">{user.name || "사용자"}</p>
            </div>
            <div className="rounded-[24px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm text-[var(--muted)]">이메일</p>
              <p className="mt-2 font-bold text-[var(--navy)]">{user.email}</p>
            </div>
            <div className="rounded-[24px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm text-[var(--muted)]">권한</p>
              <p className="mt-2 font-bold uppercase text-[var(--navy)]">{user.role}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="누적 기록 현황" description="지금까지 얼마나 꾸준히 기록했는지 보여주는 요약입니다.">
          <div className="grid gap-4">
            <div className="rounded-[24px] bg-[var(--orange)] p-5 text-white">
              <p className="text-sm text-white/72">총 거래 수</p>
              <p className="mt-3 whitespace-nowrap text-3xl font-bold leading-tight">
                {stats.transactionCount}
              </p>
            </div>
            <div className="rounded-[24px] bg-[var(--navy)] p-5 text-white">
              <p className="text-sm text-white/72">누적 수입</p>
              <p className="mt-3 overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(0.95rem,1.5vw,1.5rem)] font-bold leading-tight tracking-[-0.02em]">
                {formatCurrency(stats.totalIncome)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[var(--sage)] p-5 text-white">
              <p className="text-sm text-white/72">누적 지출</p>
              <p className="mt-3 overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(0.95rem,1.5vw,1.5rem)] font-bold leading-tight tracking-[-0.02em]">
                {formatCurrency(stats.totalExpense)}
              </p>
            </div>
          </div>
        </SectionCard>
      </section>
    </AppShell>
  );
}
