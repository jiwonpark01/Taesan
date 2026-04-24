type CategoryBreakdownItem = {
  categoryName: string;
  totalAmount: number;
  percentage: number;
};

type CategoryBreakdownProps = {
  items: CategoryBreakdownItem[];
};

export default function CategoryBreakdown({ items }: CategoryBreakdownProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-white/50 p-6 text-sm text-[var(--muted)]">
        아직 이번 달 소비 기록이 없어요. 첫 지출을 입력하면 카테고리 흐름이 여기에 쌓입니다.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.categoryName} className="space-y-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--navy)]/10 text-xs font-bold text-[var(--navy)]">
                {index + 1}
              </span>
              <span className="font-semibold text-[var(--navy)]">{item.categoryName}</span>
            </div>

            <div className="text-right">
              <p className="font-bold text-[var(--navy)]">{item.totalAmount.toLocaleString()}원</p>
              <p className="text-xs text-[var(--muted)]">{item.percentage}%</p>
            </div>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-strong)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--orange)] to-[var(--navy)]"
              style={{ width: `${Math.max(item.percentage, 6)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
