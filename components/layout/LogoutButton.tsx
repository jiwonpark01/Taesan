"use client";

import { useLogout } from "@/hooks/useLogout";

export default function LogoutButton() {
  const { loading, handleLogout } = useLogout();

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="rounded-full border border-[var(--line)] bg-white/70 px-4 py-2 text-sm font-semibold text-[var(--navy)] transition hover:border-[var(--orange)] hover:text-[var(--orange)] disabled:opacity-60"
    >
      {loading ? "로그아웃 중..." : "로그아웃"}
    </button>
  );
}
