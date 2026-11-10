export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-[10px]">
      <img src="/icons/leaf.svg" alt="" width={compact ? 32 : 44} height={compact ? 32 : 44} className="shrink-0" />
      <span
        className={`font-display leading-none ${light ? "text-white" : "text-black"} ${compact ? "text-[20px]" : "text-[24px]"}`}
      >
        Aarya Stays
      </span>
    </span>
  );
}
