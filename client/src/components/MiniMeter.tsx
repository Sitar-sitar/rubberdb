export default function MiniMeter({
  value,
  label,
  barColor = "bg-[#1768db]",
}: {
  value: number;
  label: string;
  barColor?: string;
}) {
  return (
    <div role="img" aria-label={`${label} ${value} / 5`}>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="font-bold text-[#4a5d73]">{label}</span>
        <span className="font-display text-lg leading-none font-black tabular-nums text-[#082a59]">
          {value}
          <span className="text-xs font-normal text-[#7a8fa3]">/5</span>
        </span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map(n => (
          <i
            className={`h-2 flex-1 rounded-full ${n <= value ? barColor : "bg-[#e2eaf1]"}`}
            key={n}
          />
        ))}
      </div>
    </div>
  );
}
