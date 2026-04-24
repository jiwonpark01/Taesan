import BrandMark from "@/components/layout/BrandMark";
import LogoutButton from "@/components/layout/LogoutButton";

type AppHeaderProps = {
  userName: string;
  userEmail: string;
};

export default function AppHeader({ userName, userEmail }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 px-4 pt-4 sm:px-6">
      <div className="soft-card mx-auto flex max-w-7xl items-center justify-between rounded-[28px] border border-white/60 px-5 py-4">
        <BrandMark />

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-[var(--navy)]">{userName}</p>
            <p className="text-xs text-[var(--muted)]">{userEmail}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
