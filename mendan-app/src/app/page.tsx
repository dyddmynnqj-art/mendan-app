"use client";
import { useState } from "react";
import CalendarGrid from "@/components/CalendarGrid";
import ResultTable from "@/components/ResultTable";
import { useStore } from "@/stores/store";
import { DEFAULT_DAYS } from "@/lib/types";
import { autoAssign, fallbackParse } from "@/lib/utils";

const EG = `田中\n7/10 16時以降\n7/11 終日\n\n鈴木\n7/10 17時以降\n\n佐藤\n7/11 15時〜18時\n\n山田\n7/10 15:00〜16:00希望\n7/11 午後なら可能`;

const TABS = [
  { icon: "⏰", label: "空き時間登録" },
  { icon: "👨‍👩‍👧", label: "保護者入力" },
  { icon: "🤖", label: "AI解析" },
  { icon: "📋", label: "割当結果" },
];

export default function Page() {
  const {
    settings, slots, parents, assignments,
    setSettings, setAll, setParents, applyAssignments,
    tab, setTab, analyzing, setAnalyzing,
  } = useStore();

  const [text, setText] = useState("");
  const [parseMsg, setParseMsg] = useState<{ type: string; msg: string } | null>(null);

  // ---------- SETTINGS ----------
  const handleSettings = (key: keyof typeof settings, val: string | number) =>
    setSettings({ [key]: val });

  // ---------- ANALYZE ----------
  async function analyze() {
    if (!text.trim()) { setParseMsg({ type: "warn", msg: "⚠️ テキストを入力してください" }); return; }
    setParseMsg(null);
    setAnalyzing(true);
    setTab(2);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, dayKeys: DEFAULT_DAYS.map((d) => d.key) }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setParents(data.parents);
      setParseMsg({ type: "ok", msg: `✅ ${data.parents.length}名の希望日時を解析しました` });
    } catch {
      const fb = fallbackParse(text, DEFAULT_DAYS.map((d) => d.key));
      setParents(fb);
      setParseMsg({ type: "warn", msg: `⚠️ AI解析失敗。簡易解析を使用: ${fb.length}名` });
    } finally {
      setAnalyzing(false);
    }
  }

  // ---------- ASSIGN ----------
  function runAssign() {
    const { assignments: a } = autoAssign(parents, slots, settings, DEFAULT_DAYS.map((d) => d.key));
    applyAssignments(a);
    setTab(3);
  }

  // ---------- RENDER ----------
  const STS_CLS: Record<string, string> = {
    ok:   "bg-green-50 text-green-700 border-green-200",
    warn: "bg-orange-50 text-orange-700 border-orange-200",
    err:  "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-content:center text-xl flex items-center justify-center">📅</div>
          <div>
            <h1 className="text-[15px] font-bold text-gray-900">面談スケジューラー</h1>
            <p className="text-[11px] text-gray-500">AIが保護者の希望を解析して自動で日程を割り当てます</p>
          </div>
        </div>
        {/* Tabs */}
        <div className="max-w-3xl mx-auto px-4 flex gap-0 overflow-x-auto border-t border-gray-100">
          {TABS.map((t, i) => (
            <button key={i} onClick={() => setTab(i)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors
                ${tab === i ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {t.icon} {t.label}
              {i === 2 && parents.length > 0 && (
                <span className="bg-blue-600 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">{parents.length}</span>
              )}
              {i === 3 && assignments.length > 0 && (
                <span className="bg-green-600 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">{assignments.length}</span>
              )}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5">

        {/* ===== TAB 0 ===== */}
        {tab === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-1">⏰ 面談可能な時間を登録</h2>
            <p className="text-xs text-gray-500 mb-4">枠をクリックして「可能 ✓」↔「不可」を切り替えてください</p>

            {/* Settings */}
            <div className="flex gap-3 flex-wrap items-center mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs">
              <label className="text-gray-500 font-medium">面談時間</label>
              <select value={settings.dur} onChange={(e) => handleSettings("dur", +e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs">
                {[10, 15, 20, 30].map((n) => <option key={n} value={n}>{n}分</option>)}
              </select>
              <label className="text-gray-500 font-medium">開始</label>
              <input type="time" value={settings.startTime}
                onChange={(e) => handleSettings("startTime", e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs" />
              <label className="text-gray-500 font-medium">終了</label>
              <input type="time" value={settings.endTime}
                onChange={(e) => handleSettings("endTime", e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs" />
            </div>

            {/* Legend */}
            <div className="flex gap-4 flex-wrap mb-3 text-xs text-gray-500 items-center">
              {[
                { bg: "bg-green-50 border-green-200", label: "面談可能" },
                { bg: "bg-gray-100 border-gray-200", label: "不可" },
                { bg: "bg-blue-50 border-blue-300", label: "割当済" },
              ].map((l) => (
                <span key={l.label} className="flex items-center gap-1">
                  <span className={`w-3.5 h-3.5 rounded border inline-block ${l.bg}`} />{l.label}
                </span>
              ))}
              <div className="ml-auto flex gap-2">
                <button onClick={() => setAll("available")}
                  className="px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50">全て可能</button>
                <button onClick={() => setAll("blocked")}
                  className="px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50">全てクリア</button>
              </div>
            </div>

            <CalendarGrid />

            <div className="mt-4 flex justify-end">
              <button onClick={() => setTab(1)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                次へ：保護者入力 →
              </button>
            </div>
          </div>
        )}

        {/* ===== TAB 1 ===== */}
        {tab === 1 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-1">👨‍👩‍👧 保護者の希望日時を貼り付け</h2>
            <p className="text-xs text-gray-500 mb-4">LINEやメールで届いた内容をそのまま貼り付けてください</p>

            <div className="text-xs text-gray-400 mb-1.5">▼ 例文（クリックで入力）</div>
            <div onClick={() => setText(EG)}
              className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-400 font-mono leading-relaxed mb-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors whitespace-pre-line">
              {EG}
            </div>

            <textarea value={text} onChange={(e) => setText(e.target.value)}
              placeholder="ここに保護者からのメッセージを貼り付けてください..."
              className="w-full min-h-44 p-3 border border-gray-300 rounded-lg text-sm leading-relaxed focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y" />

            <div className="mt-3 flex justify-between">
              <button onClick={() => setText("")}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">クリア</button>
              <button onClick={analyze} disabled={!text.trim()}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                🤖 AIで解析する
              </button>
            </div>
          </div>
        )}

        {/* ===== TAB 2 ===== */}
        {tab === 2 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-1">🤖 AI解析結果</h2>
            <p className="text-xs text-gray-500 mb-4">保護者の希望日時をAIが構造化データに変換します</p>

            {analyzing ? (
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg text-sm text-blue-700">
                <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                AIが解析中です...
              </div>
            ) : parseMsg ? (
              <>
                <div className={`flex items-center gap-2 p-3 rounded-lg text-sm border mb-4 ${STS_CLS[parseMsg.type]}`}>
                  {parseMsg.msg}
                </div>
                {parents.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {parents.map((p) => (
                      <div key={p.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <span className="bg-blue-600 text-white text-xs font-bold rounded px-2.5 py-1 whitespace-nowrap">{p.name}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {p.prefs.map((pr, i) => (
                            <span key={i} className="bg-blue-50 text-blue-700 border border-blue-200 text-xs rounded px-2 py-0.5">
                              {pr.all ? `${pr.date} 終日` : `${pr.date} ${pr.sh}:00〜${pr.eh}:00`}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between">
                  <button onClick={() => setTab(1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">← 入力に戻る</button>
                  {parents.length > 0 && (
                    <button onClick={runAssign}
                      className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 flex items-center gap-2">
                      ✨ 自動割当を実行
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">「保護者入力」タブで解析してください</p>
            )}
          </div>
        )}

        {/* ===== TAB 3 ===== */}
        {tab === 3 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-1">📋 面談割当結果</h2>
            <p className="text-xs text-gray-500 mb-4">セレクトで日時を手動変更 / CSV出力 / 印刷ができます</p>
            {assignments.length > 0
              ? <ResultTable />
              : <p className="text-sm text-gray-400 text-center py-8">まだ割当がありません</p>
            }
          </div>
        )}
      </main>
    </div>
  );
}
