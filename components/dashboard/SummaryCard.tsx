type SummaryCardProps = {
  label: string;
  value: string;
  tone?: "navy" | "orange" | "sage";
  hint: string;
};

const toneMap = {
  navy: "bg-[var(--navy)] text-white",
  orange: "bg-[var(--orange)] text-white",
  sage: "bg-[var(--sage)] text-white",
};

export default function SummaryCard({
  label,
  value,
  tone = "navy",
  hint,
}: SummaryCardProps) {
  return (
    <article className={`rounded-[28px] p-5 shadow-lg ${toneMap[tone]}`}>
      <p className="text-xs uppercase tracking-[0.28em] text-white/64">{label}</p>
      <p className="display-font mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-3 text-sm text-white/76">{hint}</p>
    </article>
  );
}
