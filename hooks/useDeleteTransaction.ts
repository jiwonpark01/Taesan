"use client";

import { useRouter } from "next/navigation";

import { useApiAction } from "@/hooks/useApiAction";
import { deleteTransaction } from "@/lib/api";

export function useDeleteTransaction() {
  const router = useRouter();
  const { loading, runAction } = useApiAction();

  async function handleDelete(transactionId: number) {
    const result = await runAction(async () => {
      await deleteTransaction(transactionId);
      router.refresh();
      return true;
    });

    return Boolean(result);
  }

  return {
    loading,
    handleDelete,
  };
}
