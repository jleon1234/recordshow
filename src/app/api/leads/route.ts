import { crearLead } from "@/lib/leads";

const intentos = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "x";
  const now = Date.now(), r = intentos.get(ip);
  if (r && now - r.t < 60_000 && r.n >= 5) return Response.json({ ok: false }, { status: 429 });
  intentos.set(ip, r && now - r.t < 60_000 ? { n: r.n + 1, t: r.t } : { n: 1, t: now });
  try {
    await crearLead(await req.json(), "web");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
