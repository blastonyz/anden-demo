import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

// Demo: guarda el lead en .data/leads.ndjson. En producción este punto crea un crm.lead en Odoo
// (JSON-RPC) con credenciales en variables de entorno; no hay nada de Odoo conectado todavía.

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (clip(body.website, 10)) return Response.json({ ok: true }); // honeypot

  const lead = {
    at: new Date().toISOString(),
    nombre: clip(body.nombre, 80),
    email: clip(body.email, 120),
    telefono: clip(body.telefono, 30),
    motivo: clip(body.motivo, 60),
    mensaje: clip(body.mensaje, 600),
    origen: clip(body.source, 40),
  };
  if (!lead.nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) {
    return Response.json({ ok: false, error: "datos inválidos" }, { status: 422 });
  }

  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "leads.ndjson"), JSON.stringify(lead) + "\n");
  return Response.json({ ok: true });
}
