const needs = [
  { label: 'Hunger', value: 70 },
  { label: 'Energy', value: 55 },
  { label: 'Hygiene', value: 64 },
  { label: 'Social', value: 46 },
];

export function NeedsPreview() {
  return (
    <div className="w-full max-w-[286px] rounded-[34px] bg-[#F5EDDB] p-4 text-[#071711] shadow-[0_34px_80px_rgba(0,0,0,.4)]">
      <div className="flex items-center justify-between font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#071711]/65">
        <span>06:45 AM</span>
        <span className="rounded-full bg-[#D7FF3F] px-2.5 py-1 font-bold text-[#071711]">XP 6</span>
      </div>
      <p className="mt-5 font-display text-[22px] font-bold tracking-[-0.04em]">Your needs</p>
      <div className="mt-4 space-y-3">
        {needs.map((need) => (
          <div key={need.label} className="flex items-center gap-3">
            <span className="w-14 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-[#071711]/60">{need.label}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#DED3BC]">
              <span className="landing-need-bar block h-full rounded-full bg-[#0C2B23]" style={{ width: `${need.value}%` }} />
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-[18px] bg-[#FF6B4A] p-3">
        <p className="font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-[#071711]/65">Next up</p>
        <p className="mt-1 font-display text-sm font-bold">Reach the OPD</p>
      </div>
      <div className="mt-2 rounded-full bg-[#071711] px-4 py-2.5 text-center text-[11px] font-bold text-[#F5EDDB]">Back to the map</div>
    </div>
  );
}
