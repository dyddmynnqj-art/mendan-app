import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { text, dayKeys } = await req.json();
    if (!text?.trim()) return NextResponse.json({ error: "empty" }, { status: 400 });

    const prompt = `以下は保護者から届いたメッセージです。各保護者の名前と希望日時を抽出してJSONで返してください。

メッセージ:
${text}

利用可能な日付: ${dayKeys.join(", ")}

JSONのみ返してください（説明不要）:
[{"name":"保護者名","prefs":[{"date":"7/10","sh":16,"eh":18,"all":false}]}]

ルール:
- 終日→all:true,sh:8,eh:20
- 午後→sh:13,eh:20  午前→sh:8,eh:12
- ○時以降→sh:その時刻,eh:20
- ○時まで→sh:8,eh:その時刻
- ○時〜○時→sh/ehをその値に
- 日付はリストにある日付のみ対象`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });

    const txt = (msg.content[0] as { type: string; text: string }).text;
    const m = txt.match(/\[[\s\S]*\]/);
    if (!m) throw new Error("json-not-found");

    const parents = JSON.parse(m[0]).map(
      (p: { name: string; prefs: unknown[] }, i: number) => ({ ...p, id: `p${i}` })
    );
    return NextResponse.json({ parents });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
