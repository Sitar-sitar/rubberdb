export default function MiniMeter({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[9px] font-bold tracking-[.08em] text-[#6a7887]">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <i
            className={`h-1 flex-1 ${n <= value ? "bg-[#c7fa42]" : "bg-[#e5eaee]"}`}
            key={n}
          />
        ))}
      </div>
    </div>
  );
}
