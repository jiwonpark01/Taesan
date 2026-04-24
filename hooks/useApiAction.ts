"use client";

import { useState } from "react";

export function useApiAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAction<T>(action: () => Promise<T>) {
    setLoading(true);
    setError("");

    try {
      return await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "요청을 처리하는 중 문제가 발생했습니다.");
      return null;
    } finally {
      setLoading(false);
    }
  }

  function clearError() {
    setError("");
  }

  return {
    loading,
    error,
    setError,
    clearError,
    runAction,
  };
}
