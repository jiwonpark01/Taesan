import Link from "next/link";

type BrandMarkProps = {
  compact?: boolean;
};

export default function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-[var(--navy)] shadow-lg">
        <div className="mountain-ridge absolute inset-x-0 bottom-0 h-5 bg-[var(--orange)]" />
        <div className="mountain-ridge absolute inset-x-0 bottom-0 h-7 bg-[#274c77]" />
        <span className="relative z-10 text-sm font-bold text-white">T</span>
      </div>

      <div className={compact ? "hidden sm:block" : ""}>
        <p className="display-font text-lg font-bold tracking-tight text-[var(--navy)]">
          TAESAN
        </p>
        <p className="text-xs text-[var(--muted)]">티끌모아 태산</p>
      </div>
    </Link>
  );
}
