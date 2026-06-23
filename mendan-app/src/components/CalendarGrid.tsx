"use client";
import { useStore } from "@/stores/store";
import { DEFAULT_DAYS } from "@/lib/types";
import { genTimes } from "@/lib/utils";

const CLS: Record<string, string> = {
  available: "bg-green-50 border-green-200 text-green-700 hover:bg-green-100 cursor-pointer",
  blocked:   "bg-gray-100 border-gray-200 text-gray-300 hover:bg-gray-200 cursor-pointer",
  assigned:  "bg-blue-50 border-blue-300 text-blue-700 cursor-default text-[10px] font-semibold",
};

export default function CalendarGrid() {
  const { settings, slots, assignments, toggleSlot } = useStore();
  const times = genTimes(settings);
  const cols = `56px repeat(${DEFAULT_DAYS.length}, 1fr)`;

  return (
    <div className="overflow-x-auto">
      {/* Header */}
      <div className="grid gap-0.5 mb-0.5" style={{ gridTemplateColumns: cols }}>
        <div />
        {DEFAULT_DAYS.map((d) => (
          <div key={d.key} className="bg-blue-600 text-white text-center py-2 rounded-lg">
            <div className="text-[11px] font-bold">{d.label}</div>
            <div className="text-[10px] opacity-75">{d.key}</div>
          </div>
        ))}
      </div>
      {/* Body */}
      <div className="grid gap-0.5" style={{ gridTemplateColumns: cols }}>
        {times.map((t) => (
          <>
            <div key={`lbl-${t}`} className="text-right pr-2 text-[11px] text-gray-400 font-medium leading-[30px] h-[30px]">
              {t}
            </div>
            {DEFAULT_DAYS.map((d) => {
              const k = `${d.key}_${t}`;
              const slot = slots[k];
              if (!slot) return <div key={k} className="h-[30px]" />;
              const label =
                slot.state === "assigned"
                  ? (assignments.find((a) => a.sk === k)?.name ?? "")
                  : slot.state === "available" ? "✓" : "";
              return (
                <div
                  key={k}
                  onClick={() => toggleSlot(k)}
                  className={`h-[30px] border rounded flex items-center justify-center text-xs transition-all select-none ${CLS[slot.state]}`}
                >
                  {label}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
