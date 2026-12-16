"use client";

import { useState } from "react";

const motivos = ["Agendar una visita", "Conocer el coliving", "Alquiler temporal", "Otro motivo"];

export default function LeadForm({ onClose, source }: { onClose: () => void; source: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });
      setState(r.ok ? "ok" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="card" role="dialog" aria-label="Agendar visita">
      <h2>Agendar visita</h2>
      <p className="sub">Dejanos tus datos y te contactamos para coordinar.</p>
      {state === "ok" ? (
        <>
          <p className="msg">¡Listo! Recibimos tu consulta.</p>
          <div className="row">
            <button className="pill" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={onSubmit}>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" required maxLength={80} autoComplete="name" />
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required maxLength={120} autoComplete="email" />
          <label htmlFor="tel">Teléfono</label>
          <input id="tel" name="telefono" type="tel" maxLength={30} autoComplete="tel" />
          <label htmlFor="motivo">Motivo</label>
          <select id="motivo" name="motivo" defaultValue={motivos[0]}>
            {motivos.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <label htmlFor="mensaje">Mensaje (opcional)</label>
          <textarea id="mensaje" name="mensaje" rows={3} maxLength={600} />
          {state === "error" && <p className="msg">No se pudo enviar. Probá de nuevo.</p>}
          <div className="row">
            <button type="button" className="pill" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="pill primary" disabled={state === "sending"}>
              {state === "sending" ? "Enviando…" : "Enviar"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
