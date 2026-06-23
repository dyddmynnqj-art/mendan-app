import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Slot, Parent, Assignment, Settings } from "@/lib/types";
import { DEFAULT_DAYS } from "@/lib/types";
import { genTimes, sk } from "@/lib/utils";

const DEFAULT_SETTINGS: Settings = { dur: 20, startTime: "15:00", endTime: "18:00" };

function buildSlots(s: Settings, prev: Record<string, Slot> = {}): Record<string, Slot> {
  const result: Record<string, Slot> = {};
  genTimes(s).forEach((t) =>
    DEFAULT_DAYS.forEach((d) => {
      const k = sk(d.key, t);
      result[k] = prev[k] ?? { key: k, date: d.key, time: t, state: "blocked" };
    })
  );
  return result;
}

interface Store {
  settings: Settings;
  slots: Record<string, Slot>;
  parents: Parent[];
  assignments: Assignment[];
  tab: number;
  analyzing: boolean;

  setSettings: (s: Partial<Settings>) => void;
  toggleSlot: (k: string) => void;
  setAll: (v: "available" | "blocked") => void;
  setParents: (p: Parent[]) => void;
  applyAssignments: (a: Assignment[]) => void;
  manualMove: (pid: string, newKey: string) => void;
  setTab: (n: number) => void;
  setAnalyzing: (v: boolean) => void;
}

export const useStore = create<Store>()(
  immer((set) => ({
    settings: DEFAULT_SETTINGS,
    slots: buildSlots(DEFAULT_SETTINGS),
    parents: [],
    assignments: [],
    tab: 0,
    analyzing: false,

    setSettings: (s) =>
      set((st) => {
        st.settings = { ...st.settings, ...s };
        st.slots = buildSlots(st.settings, st.slots);
      }),

    toggleSlot: (k) =>
      set((st) => {
        const slot = st.slots[k];
        if (!slot || slot.state === "assigned") return;
        slot.state = slot.state === "available" ? "blocked" : "available";
      }),

    setAll: (v) =>
      set((st) => {
        Object.values(st.slots).forEach((s) => { if (s.state !== "assigned") s.state = v; });
      }),

    setParents: (p) => set((st) => { st.parents = p; }),

    applyAssignments: (a) =>
      set((st) => {
        // reset old
        Object.values(st.slots).forEach((s) => { if (s.state === "assigned") s.state = "available"; });
        a.forEach((x) => { if (st.slots[x.sk]) st.slots[x.sk].state = "assigned"; });
        st.assignments = a;
      }),

    manualMove: (pid, newKey) =>
      set((st) => {
        const old = st.assignments.find((a) => a.pid === pid);
        if (old && st.slots[old.sk]) st.slots[old.sk].state = "available";
        if (st.slots[newKey]?.state === "available") {
          st.slots[newKey].state = "assigned";
          const [date, time] = newKey.split("_");
          if (old) { old.date = date; old.time = time; old.sk = newKey; }
        }
      }),

    setTab: (n) => set((st) => { st.tab = n; }),
    setAnalyzing: (v) => set((st) => { st.analyzing = v; }),
  }))
);
