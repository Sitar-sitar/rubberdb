export default function MiniMeter({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div role="img" aria-label={`${label} ${value} / 5`}>
      <div className="mb-1 flex items-baseline justify-between text-xs font-bold text-[#4a5d73]">
        <span>{label}</span>
        <span className="font-display text-xl leading-none font-black text-[#082a59]">
          {value}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map(n => (
          <i
            className={`h-2 flex-1 rounded-sm ${n <= value ? "bg-[#1768db]" : "bg-[#dbe4ec]"}`}
            key={n}
          />
        ))}
      </div>
    </div>
  );
}
