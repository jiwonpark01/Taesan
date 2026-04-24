import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/layout/AppShell";
import DeleteTransactionButton from "@/components/transactions/DeleteTransactionButton";
import SectionCard from "@/components/ui/SectionCard";
import { formatCurrency, formatDate } from "@/lib/format";
import { listRecentTransactions } from "@/lib/services/transactions";
import { getSessionUser } from "@/lib/session";

export default async function TransactionsPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const transactions = await listRecentTransactions(user.userId);

  return (
    <AppShell
      currentPath="/transactions"
      user={{ name: user.name, email: user.email }}
      title="거래 내역 관리"
      description="기록한 수입과 지출을 차근차근 돌아보고 필요한 흐름만 남겨 정리해보세요."
      actions={
        <Link
          href="/transactions/new"
          className="rounded-full bg-[var(--orange)] px-5 py-3 text-sm font-bold text-white"
        >
          거래 추가
        </Link>
      }
    >
      <SectionCard
        title="전체 거래 리스트"
        description="최근 50개의 거래를 확인할 수 있습니다. 필요한 내역은 수정하고, 불필요한 기록은 삭제해 흐름을 깔끔하게 관리해보세요."
      >
        {transactions.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-white/50 p-6 text-sm text-[var(--muted)]">
            아직 거래 내역이 없습니다. 첫 거래를 입력해보세요.
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="grid gap-4 rounded-[26px] border border-[var(--line)] bg-white/70 p-4 lg:grid-cols-[1.15fr_1fr_0.8fr_0.95fr]"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                    {transaction.type === "income" ? "Income" : "Expense"}
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--navy)]">
                    {transaction.categoryName}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {transaction.memo || "메모 없음"}
                  </p>
                </div>

                <div className="text-sm text-[var(--muted)]">
                  <p>{formatDate(transaction.transactionDate)}</p>
                  <p className="mt-1">{transaction.paymentMethod || "결제수단 없음"}</p>
                  <p className="mt-1">{transaction.isFixed ? "고정 거래" : "일반 거래"}</p>
                </div>

                <div className="flex items-center lg:justify-end">
                  <p
                    className={`text-lg font-bold ${
                      transaction.type === "income" ? "text-[var(--sage)]" : "text-[var(--orange)]"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>

                <div className="flex items-center gap-2 lg:justify-end">
                  <Link
                    href={`/transactions/${transaction.id}`}
                    className="inline-flex h-11 min-w-[72px] items-center justify-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--navy)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
                  >
                    수정
                  </Link>
                  <DeleteTransactionButton transactionId={transaction.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </AppShell>
  );
}
