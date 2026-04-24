import Link from "next/link";

const navigation = [
  { href: "/dashboard", label: "대시보드", description: "이번 달 흐름" },
  { href: "/transactions/new", label: "거래 입력", description: "수입과 지출 기록" },
  { href: "/transactions", label: "거래 내역", description: "조회와 관리" },
  { href: "/mypage", label: "마이페이지", description: "내 정보와 현황" },
];

type AppSidebarProps = {
  currentPath: string;
};

export default function AppSidebar({ currentPath }: AppSidebarProps) {
  return (
    <aside className="soft-card rounded-[28px] border border-white/60 p-5">
      <div className="rounded-[24px] bg-[var(--navy)] p-5 text-white">
        <p className="text-xs uppercase tracking-[0.32em] text-white/60">Money Trail</p>
        <h2 className="display-font mt-3 text-2xl font-bold">TAESAN</h2>
      </div>

      <nav className="mt-5 space-y-2">
        {navigation.map((item) => {
          const isActive = currentPath === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-[22px] border px-4 py-4 transition ${
                isActive
                  ? "border-transparent bg-[var(--orange)] text-white shadow-lg"
                  : "border-[var(--line)] bg-white/70 text-[var(--navy)] hover:border-[var(--orange)]"
              }`}
            >
              <p className="text-sm font-bold">{item.label}</p>
              <p className={`mt-1 text-xs ${isActive ? "text-white/80" : "text-[var(--muted)]"}`}>
                {item.description}
              </p>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
