"use client";
import { useStore } from "@/stores/store";
import { DEFAULT_DAYS } from "@/lib/types";
import { genTimes, sk, toCSV } from "@/lib/utils";

export default function ResultTable() {
  const { parents, assignments, slots, settings, manualMove } = useStore();
  const times = genTimes(settings);
  const unassigned = parents.filter((p) => !assignments.find((a) => a.pid === p.id));

  function availKeys(pid: string) {
    const cur = assignments.find((a) => a.pid === pid);
    const keys: string[] = [];
    DEFAULT_DAYS.forEach((d) =>
      times.forEach((t) => {
        const k = sk(d.key, t);
        if (slots[k]?.state === "available" || cur?.sk === k) keys.push(k);
      })
    );
    return keys;
  }

  function dlCSV() {
    const c = toCSV(parents, assignments);
    const b = new Blob([c], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "面談日程.csv";
    a.click();
  }

  return (
    <div>
      {/* Summary */}
      <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium mb-4 border ${
        unassigned.length === 0
          ? "bg-green-50 text-green-700 border-green-200"
          : "bg-orange-50 text-orange-700 border-orange-200"
      }`}>
        {unassigned.length === 0 ? "✅" : "⚠️"}
        {parents.length}名中 {assignments.length}名を割り当て済み
        {unassigned.length > 0 && `（未割当：${unassigned.map((p) => p.name).join("、")}）`}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mb-4 no-print">
        <button onClick={dlCSV}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-1">
          📥 CSV出力
        </button>
        <button onClick={() => window.print()}
          className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1">
          🖨️ 印刷 / PDF
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="bg-gray-50 border border-gray-200 px-3 py-2 text-left text-xs text-gray-500 font-semibold">保護者名</th>
              <th className="bg-gray-50 border border-gray-200 px-3 py-2 text-left text-xs text-gray-500 font-semibold">面談日時</th>
              <th className="bg-gray-50 border border-gray-200 px-3 py-2 text-left text-xs text-gray-500 font-semibold no-print">手動変更</th>
            </tr>
          </thead>
          <tbody>
            {parents.map((p) => {
              const a = assignments.find((x) => x.pid === p.id);
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-2 font-semibold">{p.name}</td>
                  <td className="border border-gray-200 px-3 py-2">
                    {a ? (
                      <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 rounded-lg px-3 py-1 text-xs font-semibold">
                        ✓ {a.date} {a.time}
                      </span>
                    ) : (
                      <span className="inline-flex items-center bg-red-50 text-red-600 border border-red-200 rounded-lg px-3 py-1 text-xs">
                        ✗ 割当不可
                      </span>
                    )}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 no-print">
                    <select
                      value={a?.sk ?? ""}
                      onChange={(e) => e.target.value && manualMove(p.id, e.target.value)}
                      className="text-xs border border-gray-300 rounded-md px-2 py-1 bg-white"
                    >
                      <option value="">-- 変更 --</option>
                      {availKeys(p.id).map((k) => {
                        const [date, time] = k.split("_");
                        return <option key={k} value={k}>{date} {time}</option>;
                      })}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
