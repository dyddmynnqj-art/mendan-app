import type { Parent, Slot, Assignment, Settings } from "./types";

export const t2m = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const m2t = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const sk = (date: string, time: string) => `${date}_${time}`;

export function genTimes(s: Settings): string[] {
  const start = t2m(s.startTime), end = t2m(s.endTime);
  const out: string[] = [];
  for (let t = start; t < end; t += s.dur) out.push(m2t(t));
  return out;
}

/** 自動割当：希望数が少ない人を優先 */
export function autoAssign(
  parents: Parent[],
  slots: Record<string, Slot>,
  settings: Settings,
  dayKeys: string[]
): { assignments: Assignment[]; unassigned: string[] } {
  const assignments: Assignment[] = [];
  const unassigned: string[] = [];
  const used = new Set<string>();
  const times = genTimes(settings);

  const sorted = [...parents].sort((a, b) => a.prefs.length - b.prefs.length);

  sorted.forEach((p) => {
    let ok = false;
    for (const pr of p.prefs) {
      if (!dayKeys.includes(pr.date)) continue;
      for (const t of times) {
        const sm = t2m(t);
        if (sm >= pr.sh * 60 && sm + settings.dur <= pr.eh * 60) {
          const k = sk(pr.date, t);
          if (slots[k]?.state === "available" && !used.has(k)) {
            used.add(k);
            assignments.push({ pid: p.id, name: p.name, date: pr.date, time: t, sk: k });
            ok = true;
            break;
          }
        }
      }
      if (ok) break;
    }
    if (!ok) unassigned.push(p.name);
  });

  return { assignments, unassigned };
}

/** フォールバック解析（APIキーなし時） */
export function fallbackParse(text: string, dayKeys: string[]): Parent[] {
  const lines = text.split("\n");
  const result: Parent[] = [];
  let cur: Parent | null = null;

  lines.forEach((l) => {
    l = l.trim();
    if (!l) return;
    if (!/\d/.test(l) && l.length <= 6 && !/[/]/.test(l)) {
      cur = { id: `p${result.length}`, name: l, prefs: [] };
      result.push(cur);
    } else if (cur) {
      const dm = l.match(/(\d+)\/(\d+)/);
      if (!dm) return;
      const date = `${dm[1]}/${dm[2]}`;
      if (!dayKeys.includes(date)) return;
      let sh = 8, eh = 20, all = false;
      if (/終日/.test(l)) { all = true; }
      else if (/午後/.test(l)) { sh = 13; }
      else if (/午前/.test(l)) { eh = 12; }
      else {
        const tm = l.match(/(\d+)[時:]/); if (tm) sh = +tm[1];
        const em = l.match(/[〜~](\d+)/); if (em) eh = +em[1];
      }
      cur.prefs.push({ date, sh, eh, all });
    }
  });
  return result.filter((r) => r.prefs.length > 0);
}

export function toCSV(parents: Parent[], assignments: Assignment[]): string {
  const rows = ["\uFEFF保護者名,面談日,時刻"];
  parents.forEach((p) => {
    const a = assignments.find((x) => x.pid === p.id);
    rows.push(a ? `${p.name},${a.date},${a.time}` : `${p.name},未割当,`);
  });
  return rows.join("\n");
}
