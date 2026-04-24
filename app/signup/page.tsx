import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/AuthForm";
import BrandMark from "@/components/layout/BrandMark";
import { getSessionUser } from "@/lib/session";

export default async function SignupPage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">
        <BrandMark />

        <div className="mt-8">
          <AuthForm mode="signup" />
        </div>
      </div>
    </div>
  );
}
