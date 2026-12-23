import { GoogleGenAI } from "@google/genai";
import { analysisInput, fallbackInsight, insightSchema } from "@/lib/insights";
import { getUserId } from "@/lib/auth";

export async function POST(request: Request) {
  // Only logged-in users can use the AI endpoint (protects the Gemini quota).
  if (!(await getUserId())) return Response.json({ error: "Please log in" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = analysisInput.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid spending totals" }, { status: 400 });
  const fallback = fallbackInsight(parsed.data);
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model || !parsed.data.length) return Response.json({ ...fallback, source: "rules" });
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: `Summarize these aggregate expense totals in USD. Return JSON with summary (highest category), pattern, and suggestions (exactly two short practical suggestions). Totals: ${JSON.stringify(parsed.data)}`,
      config: { responseMimeType: "application/json" },
    });
    const result = insightSchema.safeParse(JSON.parse(response.text ?? ""));
    if (result.success) return Response.json({ ...result.data, source: "gemini" });
  } catch {
    // The deterministic summary remains available if the provider fails.
  }
  return Response.json({ ...fallback, source: "rules" });
}
