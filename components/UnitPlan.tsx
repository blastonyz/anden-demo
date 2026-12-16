"use client";

import Vista360 from "./Vista360";

import { useLayoutEffect, useMemo, useRef, useState } from "react";

/**
 * Selector de unidades sobre la vista de planta (render de Blender, esquemático hasta tener el plano real).
 * Coordenadas crudas en % del render 1000×1000; el PNG está recortado a x 30–70 %, y 15–90 %.
 */
type Kind = "simple" | "big";
const RAW: { id: string; kind: Kind; tl: [number, number]; br: [number, number]; m2: number }[] = [
  { id: "01", kind: "simple", tl: [32.5, 73.5], br: [47.5, 87.5], m2: 33.6 },
  { id: "02", kind: "simple", tl: [32.5, 59.5], br: [47.5, 73.5], m2: 33.6 },
  { id: "03", kind: "simple", tl: [32.5, 45.5], br: [47.5, 59.5], m2: 33.6 },
  { id: "04", kind: "simple", tl: [32.5, 31.5], br: [47.5, 45.5], m2: 33.6 },
  { id: "05", kind: "simple", tl: [32.5, 17.5], br: [47.5, 31.5], m2: 33.6 },
  { id: "06", kind: "big", tl: [52.5, 65.0], br: [67.5, 87.5], m2: 54 },
  { id: "07", kind: "big", tl: [52.5, 42.5], br: [67.5, 65.0], m2: 54 },
  { id: "08", kind: "simple", tl: [52.5, 30.0], br: [67.5, 42.5], m2: 30 },
  { id: "09", kind: "simple", tl: [52.5, 17.5], br: [67.5, 30.0], m2: 30 },
];
// Vista de planta fotorrealista (último cuadro del clip): centros de cada unidad en % de la imagen 16:9.
const ROWS = [85.2, 64.8, 45.4, 29.6, 12];
const RAW2 = [
  ...ROWS.map((y, i) => ({ id: `0${i + 1}`, cx: 37.5, cy: y })),
  ...ROWS.map((y, i) => ({ id: i === 4 ? "10" : `0${i + 6}`, cx: 62.5, cy: y })),
];
const fx = (x: number) => ((x - 30) / 40) * 100;
const fy = (y: number) => ((y - 15) / 75) * 100;
const FLOORS = [2, 3, 4, 5, 6];
type Status = "libre" | "reservada" | "ocupada";
// Estados de ejemplo, determinísticos (no hay inventario real todavía).
const statusOf = (floor: number, i: number): Status => {
  const v = (floor * 7 + i * 5) % 9;
  return v < 5 ? "libre" : v < 7 ? "reservada" : "ocupada";
};
const PHOTOS: Record<Kind, { src: string; alt: string }[]> = {
  simple: [
    { src: "/img/anden7.webp", alt: "Unidad simple, estar y cocina" },
    { src: "/img/anden7-2.webp", alt: "Unidad simple, barra de madera" },
    { src: "/img/anden7-3.webp", alt: "Unidad simple, dormitorio" },
  ],
  big: [
    { src: "/img/anden6.webp", alt: "Unidad grande tipo hotel" },
    { src: "/img/anden2.webp", alt: "Unidad grande, dormitorio" },
    { src: "/img/anden10.webp", alt: "Unidad grande, estar" },
  ],
};
const label = { simple: "Unidad simple · barra de madera", big: "Unidad grande · estilo hotel · apta Airbnb" } as const;

export default function UnitPlan({ onClose, onLead, bgPhoto }: { onClose: () => void; onLead: (unit: string) => void; bgPhoto?: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = viewport.current!;
    const center = () => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; };
    const observer = new ResizeObserver(center);
    observer.observe(el);
    center();
    return () => observer.disconnect();
  }, []);
  const [floor, setFloor] = useState(3);
  const [sel, setSel] = useState<number | null>(null);
  const [photo, setPhoto] = useState(0);
  const units = useMemo(
    () =>
      bgPhoto
        ? RAW2.map((u, i) => ({ id: u.id, kind: "simple" as Kind, tl: [0, 0] as [number, number], br: [0, 0] as [number, number], m2: 30, cx: u.cx, cy: u.cy, status: statusOf(floor, i), code: `${floor}${u.id}` }))
        : RAW.map((u, i) => ({ ...u, cx: 0, cy: 0, status: statusOf(floor, i), code: `${floor}${u.id}` })),
    [floor, bgPhoto],
  );
  const cur = sel !== null ? units[sel] : null;
  return (
    <div className={bgPhoto ? "units photo" : "units"} role="dialog" aria-label="Unidades">
      <header>
        <h2>Unidades</h2>
        <div className="floors" role="tablist" aria-label="Piso">
          {FLOORS.map((f) => (
            <button key={f} aria-label={`Piso ${f}`} role="tab" aria-selected={f === floor} onClick={() => { setFloor(f); setSel(null); }}>
              <span>Piso </span>{f}
            </button>
          ))}
        </div>
        <button className="pill" onClick={onClose} aria-label="Volver al recorrido">Volver<span>&nbsp;al recorrido</span></button>
        <p className="legend mobile-key"><i className="libre" /> Libre <i className="reservada" /> Reservada <i className="ocupada" /> Ocupada</p>
      </header>
      <div className="body" ref={viewport}>
        <div className={bgPhoto ? "plan photo" : "plan"}>
          <img src={bgPhoto ?? "/img/plan-tipo.png"} alt={`Planta del piso ${floor}`} />
          {units.map((u, i) => (
            <button
              key={u.code}
              className={`unit ${bgPhoto ? "dot" : ""} ${u.status} ${sel === i ? "on" : ""}`}
              style={
                bgPhoto
                  ? { left: `${u.cx}%`, top: `${u.cy}%` }
                  : { left: `${fx(u.tl[0])}%`, top: `${fy(u.tl[1])}%`, width: `${fx(u.br[0]) - fx(u.tl[0])}%`, height: `${fy(u.br[1]) - fy(u.tl[1])}%` }
              }
              onClick={() => { setSel(i); setPhoto(0); }}
              aria-label={`Unidad ${u.code}, ${u.status}`}
            >
              <span>{u.code}</span>
            </button>
          ))}
          <p className="legend"><i className="libre" /> Libre <i className="reservada" /> Reservada <i className="ocupada" /> Ocupada</p>
        </div>
        <aside className={cur ? "ucard selected" : "ucard"}>
          {cur ? (
            <>
              <button className="btn close-unit" aria-label="Cerrar ficha" onClick={() => setSel(null)}>×</button>
              <img src={PHOTOS[cur.kind][photo].src} alt={PHOTOS[cur.kind][photo].alt} />
              <div className="thumbs">
                {PHOTOS[cur.kind].map((p, i) => (
                  <button key={p.src} aria-label={`Foto ${i + 1}`} aria-current={i === photo} onClick={() => setPhoto(i)}>
                    <img src={p.src} alt="" />
                  </button>
                ))}
              </div>
              {cur.kind === "simple" && <Vista360 />}
              <h3>Unidad {cur.code}</h3>
              <p className="sub">{label[cur.kind]}</p>
              <p className="meta">{cur.m2} m² · Piso {floor} · <b className={cur.status}>{cur.status}</b></p>
              <button className="pill primary" disabled={cur.status === "ocupada"} onClick={() => onLead(cur.code)}>
                Solicitar información
              </button>
            </>
          ) : (
            <p className="sub">Elegí una unidad en la planta. Distribución y estados de ejemplo, a reemplazar con el inventario real.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
