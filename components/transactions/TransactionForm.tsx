"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import { useApiAction } from "@/hooks/useApiAction";
import { createTransaction, updateTransaction } from "@/lib/api";

type Category = {
  id: number;
  name: string;
  type: "income" | "expense";
};

type TransactionInitialValues = {
  id?: number;
  type: "income" | "expense";
  categoryId: number;
  amount: number;
  transactionDate: string;
  paymentMethod: string;
  memo: string;
  isFixed: boolean;
};

type TransactionFormProps = {
  categories: Category[];
  mode?: "create" | "edit";
  initialValues?: TransactionInitialValues;
};

export default function TransactionForm({
  categories,
  mode = "create",
  initialValues,
}: TransactionFormProps) {
  const router = useRouter();
  const [type, setType] = useState<"income" | "expense">(initialValues?.type ?? "expense");
  const { loading, error, runAction, clearError } = useApiAction();

  const filteredCategories = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();

    const formData = new FormData(event.currentTarget);
    const categoryId = Number(formData.get("categoryId"));
    const selectedCategory = categories.find((category) => category.id === categoryId);
    const isFixed = type === "expense" && selectedCategory?.name === "고정지출";

    const payload = {
      type,
      categoryId,
      amount: Number(formData.get("amount")),
      transactionDate: String(formData.get("transactionDate")),
      paymentMethod: String(formData.get("paymentMethod") || ""),
      memo: String(formData.get("memo") || ""),
      isFixed,
    } as const;

    await runAction(async () => {
      if (mode === "edit" && initialValues?.id) {
        await updateTransaction(initialValues.id, payload);
      } else {
        await createTransaction(payload);
      }

      router.push("/transactions");
      router.refresh();
      return true;
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      <div className="md:col-span-2 flex gap-3">
        <button
          type="button"
          onClick={() => setType("expense")}
          className={`rounded-full px-5 py-3 text-sm font-bold transition ${
            type === "expense"
              ? "bg-[var(--orange)] text-white"
              : "border border-[var(--line)] bg-white text-[var(--navy)]"
          }`}
        >
          지출
        </button>
        <button
          type="button"
          onClick={() => setType("income")}
          className={`rounded-full px-5 py-3 text-sm font-bold transition ${
            type === "income"
              ? "bg-[var(--sage)] text-white"
              : "border border-[var(--line)] bg-white text-[var(--navy)]"
          }`}
        >
          수입
        </button>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-[var(--navy)]">금액</span>
        <input
          name="amount"
          type="number"
          min="1"
          defaultValue={initialValues?.amount ?? ""}
          required
          className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
          placeholder="예: 35000"
        />
      </label>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-[var(--navy)]">카테고리</span>
        <select
          name="categoryId"
          defaultValue={initialValues?.categoryId ?? ""}
          required
          className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
        >
          <option value="">카테고리 선택</option>
          {filteredCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <p className="md:col-span-2 text-sm text-[var(--muted)]">
        고정지출 카테고리를 선택하면 자동으로 고정 거래로 분류됩니다.
      </p>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-[var(--navy)]">거래일</span>
        <input
          name="transactionDate"
          type="date"
          defaultValue={initialValues?.transactionDate ?? ""}
          required
          className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
        />
      </label>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-[var(--navy)]">결제수단</span>
        <input
          name="paymentMethod"
          defaultValue={initialValues?.paymentMethod ?? ""}
          className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
          placeholder="현금 / 카드 / 계좌이체"
        />
      </label>

      <label className="space-y-2 md:col-span-2">
        <span className="text-sm font-semibold text-[var(--navy)]">메모</span>
        <textarea
          name="memo"
          rows={4}
          defaultValue={initialValues?.memo ?? ""}
          className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--orange)]"
          placeholder="소비 이유나 메모를 남겨보세요"
        />
      </label>

      {error ? (
        <p className="md:col-span-2 rounded-2xl bg-[var(--orange)]/12 px-4 py-3 text-sm font-medium text-[var(--orange)]">
          {error}
        </p>
      ) : null}

      <div className="md:col-span-2 flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[var(--navy)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--navy-soft)] disabled:opacity-60"
        >
          {loading ? "저장 중..." : mode === "edit" ? "거래 수정" : "거래 저장"}
        </button>
        <Link
          href="/transactions"
          className="rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--navy)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
        >
          취소
        </Link>
      </div>
    </form>
  );
}
