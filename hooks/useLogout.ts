"use client";

import { useRouter } from "next/navigation";

import { useApiAction } from "@/hooks/useApiAction";
import { logout } from "@/lib/api";

export function useLogout() {
  const router = useRouter();
  const { loading, runAction } = useApiAction();

  async function handleLogout() {
    const result = await runAction(async () => {
      await logout();
      router.push("/login");
      router.refresh();
      return true;
    });

    return Boolean(result);
  }

  return {
    loading,
    handleLogout,
  };
}
