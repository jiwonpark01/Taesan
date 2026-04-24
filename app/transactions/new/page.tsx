import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/layout/AppShell";
import TransactionForm from "@/components/transactions/TransactionForm";
import SectionCard from "@/components/ui/SectionCard";
import { listCategories } from "@/lib/services/categories";
import { getSessionUser } from "@/lib/session";

export default async function NewTransactionPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const categories = await listCategories();

  return (
    <AppShell
      currentPath="/transactions/new"
      user={{ name: user.name, email: user.email }}
      title="새 거래 입력"
      description="필수 정보만 빠르게 기록해 수입과 지출의 흐름을 정확하게 쌓아보세요."
      actions={
        <Link
          href="/transactions"
          className="rounded-full border border-[var(--line)] bg-white/70 px-5 py-3 text-sm font-bold text-[var(--navy)]"
        >
          거래 내역 보기
        </Link>
      }
    >
      <SectionCard
        title="거래 기록 폼"
        description="지출과 수입을 구분해서 입력하면 대시보드와 분석 화면에도 바로 반영됩니다."
      >
        <TransactionForm categories={categories} />
      </SectionCard>
    </AppShell>
  );
}
