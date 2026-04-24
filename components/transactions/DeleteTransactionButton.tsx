"use client";

import { useDeleteTransaction } from "@/hooks/useDeleteTransaction";

type DeleteTransactionButtonProps = {
  transactionId: number;
};

export default function DeleteTransactionButton({
  transactionId,
}: DeleteTransactionButtonProps) {
  const { loading, handleDelete } = useDeleteTransaction();

  async function onDelete() {
    if (!confirm("이 거래를 삭제할까요?")) {
      return;
    }

    await handleDelete(transactionId);
  }

  return (
    <button
      onClick={onDelete}
      disabled={loading}
      className="inline-flex h-11 min-w-[72px] items-center justify-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--navy)] transition hover:border-[var(--orange)] hover:text-[var(--orange)] disabled:opacity-60"
    >
      {loading ? "삭제 중" : "삭제"}
    </button>
  );
}
