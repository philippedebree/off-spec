// "Your bar top": picked ingredients set out as little bottles, citrus and jars.
// Drawings ported from the Discover mockup.
import type { BarKind } from "@/lib/ingredients";

export interface BarItem {
  id: string;
  label: string;
  kind: BarKind;
  color: string;
  out: boolean;
}

const STROKE = "currentColor";

function Item({ kind, color }: { kind: BarKind; color: string }) {
  switch (kind) {
    case "bottle":
      return (
        <g>
          <path d="M16 4h8v14c0 4 8 6 8 14v40a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V32c0-8 8-10 8-14z" fill={color} fillOpacity="0.85" stroke={STROKE} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="11" y="44" width="18" height="14" rx="2" fill="#ECECEC" fillOpacity="0.85" />
          <rect x="15" y="1" width="10" height="5" rx="1.5" fill="#52525B" />
        </g>
      );
    case "small":
      return (
        <g>
          <path d="M17 34h6v8c0 2 6 4 6 9v21a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V51c0-5 6-7 6-9z" fill={color} fillOpacity="0.9" stroke={STROKE} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="14" y="56" width="12" height="9" rx="1.5" fill="#ECECEC" fillOpacity="0.85" />
          <rect x="16" y="31" width="8" height="4" rx="1" fill="#52525B" />
        </g>
      );
    case "citrus":
      return (
        <g>
          <circle cx="20" cy="60" r="15" fill={color} stroke={STROKE} strokeWidth="1.5" />
          <circle cx="20" cy="60" r="11" fill="#F3F7D8" fillOpacity="0.85" />
          <path d="M20 49v22M10.5 54.5l19 11M10.5 65.5l19-11" stroke={color} strokeWidth="1.2" />
        </g>
      );
    case "cube":
      return (
        <g>
          <rect x="6" y="56" width="16" height="16" rx="3" fill="#F4F4F5" stroke="#A1A1AA" strokeWidth="1.2" />
          <rect x="18" y="60" width="16" height="16" rx="3" fill="#F4F4F5" stroke="#A1A1AA" strokeWidth="1.2" />
          <rect x="12" y="44" width="16" height="16" rx="3" fill="#F4F4F5" stroke="#A1A1AA" strokeWidth="1.2" />
        </g>
      );
    case "jar":
      return (
        <g>
          <rect x="8" y="44" width="24" height="32" rx="7" fill={color} stroke={STROKE} strokeWidth="1.5" />
          <rect x="10" y="38" width="20" height="7" rx="2" fill="#52525B" />
          <path d="M14 56h12" stroke="#ECECEC" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "mint":
      return (
        <g>
          <path d="M20 76V40" stroke="#4F8A3A" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 58c-10-2-13 6-2 8zM20 50c10-3 13 5 2 8zM20 42c-8-6-2-12 2-4" fill={color} stroke={STROKE} strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      );
  }
}

export default function BarTop({ items }: { items: BarItem[] }) {
  return (
    <div aria-label="Your bar top" className="mb-7">
      <div className="relative flex h-[104px] items-end gap-3.5 overflow-hidden px-5">
        {items.length === 0 && (
          <p className="absolute bottom-3.5 left-5 m-0 text-sm text-ink-60">Your bar is empty. Pick an ingredient to set it out.</p>
        )}
        {items.map((b) => (
          <div key={b.id} className={`flex flex-none flex-col items-center ${b.out ? "bt-out" : "bt-in"}`}>
            <svg viewBox="0 0 40 80" width="40" height="80" aria-hidden="true" className="block overflow-visible text-ink">
              <Item kind={b.kind} color={b.color} />
            </svg>
            <span className="mt-1 max-w-[84px] truncate text-[11px] text-ink-60">{b.label}</span>
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="h-[22px] rounded-xl border-t-4 border-[#6B4C38] bg-[#4A3426] shadow-[0_10px_20px_rgba(0,0,0,0.35)]"
        style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.07) 0 2px, transparent 2px 46px)" }}
      />
    </div>
  );
}
