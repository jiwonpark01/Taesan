import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import AppShell from "@/components/layout/AppShell";
import TransactionForm from "@/components/transactions/TransactionForm";
import SectionCard from "@/components/ui/SectionCard";
import { listCategories } from "@/lib/services/categories";
import { getTransactionById } from "@/lib/services/transactions";
import { getSessionUser } from "@/lib/session";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditTransactionPage({ params }: PageProps) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const transactionId = Number(id);

  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    notFound();
  }

  const [categories, transaction] = await Promise.all([
    listCategories(),
    getTransactionById(user.userId, transactionId),
  ]);

  if (!transaction) {
    notFound();
  }

  return (
    <AppShell
      currentPath="/transactions"
      user={{ name: user.name, email: user.email }}
      title="거래 수정"
      description="기존 거래 정보를 바로잡아 더 정확한 소비 흐름과 지출 분석을 유지해보세요."
      actions={
        <Link
          href="/transactions"
          className="rounded-full border border-[var(--line)] bg-white/70 px-5 py-3 text-sm font-bold text-[var(--navy)]"
        >
          거래 내역으로
        </Link>
      }
    >
      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <SectionCard
          title="거래 수정 폼"
          description="금액, 카테고리, 날짜를 바꾸면 대시보드 통계에도 즉시 반영됩니다."
        >
          <TransactionForm
            mode="edit"
            categories={categories}
            initialValues={{
              id: transaction.id,
              type: transaction.type,
              categoryId: transaction.categoryId,
              amount: transaction.amount,
              transactionDate: transaction.transactionDate,
              paymentMethod: transaction.paymentMethod || "",
              memo: transaction.memo || "",
              isFixed: transaction.isFixed,
            }}
          />
        </SectionCard>

        <SectionCard
          title="수정 가이드"
          description="분석이 흔들리지 않도록 아래 항목을 먼저 확인해보세요."
        >
          <div className="space-y-4 text-sm leading-7 text-[var(--muted)]">
            <div className="rounded-[24px] bg-[var(--navy)] p-5 text-white">
              잘못 입력한 날짜와 카테고리를 먼저 수정하면 월별 통계가 더 정확해집니다.
            </div>
            <p>반복적으로 발생하는 지출이면 고정지출 카테고리로 바꾸는 것이 좋습니다.</p>
            <p>메모를 함께 남기면 왜 지출했는지 나중에 다시 확인하기 쉽습니다.</p>
          </div>
        </SectionCard>
      </section>
    </AppShell>
  );
}
