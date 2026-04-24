import { ReactNode } from "react";

import AppHeader from "@/components/layout/AppHeader";
import AppSidebar from "@/components/layout/AppSidebar";

type AppShellProps = {
  currentPath: string;
  user: {
    name?: string;
    email: string;
  };
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function AppShell({
  currentPath,
  user,
  title,
  description,
  actions,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen pb-10">
      <AppHeader userName={user.name || user.email} userEmail={user.email} />

      <div className="mx-auto mt-6 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[290px_1fr]">
        <AppSidebar currentPath={currentPath} />

        <main className="space-y-6">
          <section className="soft-card mountain-grid overflow-hidden rounded-[32px] border border-white/60 p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.32em] text-[var(--orange)]">
                  Taesan Finance Trail
                </p>
                <h1 className="display-font mt-3 text-3xl font-bold text-[var(--navy)] sm:text-4xl">
                  {title}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                  {description}
                </p>
              </div>

              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
          </section>

          {children}
        </main>
      </div>
    </div>
  );
}
