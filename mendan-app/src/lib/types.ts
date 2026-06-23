export type SlotState = "available" | "blocked" | "assigned";

export interface Slot {
  key: string;
  date: string;
  time: string;
  state: SlotState;
}

export interface Pref {
  date: string;
  sh: number; // startHour
  eh: number; // endHour
  all: boolean;
}

export interface Parent {
  id: string;
  name: string;
  prefs: Pref[];
}

export interface Assignment {
  pid: string;
  name: string;
  date: string;
  time: string;
  sk: string; // slotKey
}

export interface Settings {
  dur: number;       // 面談時間(分)
  startTime: string; // "15:00"
  endTime: string;   // "18:00"
}

export const DEFAULT_DAYS = [
  { label: "7/10(木)", key: "7/10" },
  { label: "7/11(金)", key: "7/11" },
  { label: "7/14(月)", key: "7/14" },
];
