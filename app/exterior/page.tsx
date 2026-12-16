"use client";

import { useEffect, useRef, useState } from "react";
import UnitPlan from "@/components/UnitPlan";
import LeadForm from "@/components/LeadForm";
import "./exterior.css";

const scenes = [
  { title: "Fachada", action: "Explorar unidades", x: 50, y: 24 },
  { title: "Planta tipo", action: "Elegir unidad", x: 50, y: 50 },
];
const still = (i: number) => "/exterior/continuo/" + i + ".webp";

export default function Exterior() {
  const [at, setAt] = useState(0);
  const [dest, setDest] = useState<number | null>(null);
  const [units, setUnits] = useState(false);
  const [lead, setLead] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const scene = scenes[at];
  const busy = dest !== null;

  function land(i: number) {
    setAt(i);
    setUnits(i === scenes.length - 1);
    setDest(null);
    setReady(false);
  }
  function travel(i: number) {
    if (busy) return;
    if (i === scenes.length) return setUnits(true);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return land(i);
    setDest(i);
  }

  useEffect(() => {
    if (dest === null) return;
    const skip = (e: KeyboardEvent) => { if (e.key === "Escape") land(dest); };
    window.addEventListener("keydown", skip);
    const timeout = window.setTimeout(() => land(dest), 30000);
    const video = player.current;
    video?.play().catch(() => { if (video === player.current) land(dest); });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("keydown", skip);
    };
  }, [dest]);

  return <main>
    <div className="stage exterior">
      {scenes.map((s,i) => <img key={s.title} src={still(i)} alt={s.title}
        aria-hidden={i !== at} style={{ opacity: i === at ? 1 : 0 }} />)}
      {dest !== null && <video ref={player} muted playsInline
        src={"/exterior/continuo/" + at + "-" + dest + ".mp4"}
        style={{opacity: ready ? 1 : 0}} onPlaying={() => setReady(true)}
        onEnded={() => land(dest)} onError={() => land(dest)} />}
      {!busy && !units && <button className="chip hotspot" style={{left: scene.x+"%", top: scene.y+"%"}}
        onClick={() => travel(at+1)}><span className="dot" />{scene.action}</button>}
    </div>
    {!units && <div className="topbar">
      {dest !== null ? <button className="pill" onClick={() => land(dest)}>Omitir</button> : <>
        {at > 0 ? <button className="pill" onClick={() => travel(at-1)}>← Volver</button> :
          <a className="pill" style={{color:"inherit",textDecoration:"none"}} href="/">Recorrido interior</a>}
        <div className="chip title-chip" aria-live="polite"><small>Andén</small><strong>{scene.title}</strong></div>
        <div className="spacer"/>
        <button className="pill" onClick={() => land(1)}>Unidades</button>
      </>}
    </div>}
    {!units && !busy && <div className="bottom">
      <small>DEMO · DATOS ILUSTRATIVOS</small><div className="spacer"/>
      <button className="pill" onClick={() => setLead("exterior-"+at)}>Agendar visita</button>
    </div>}
    {units && <UnitPlan bgPhoto={still(1)} onClose={() => setUnits(false)}
      onLead={u => setLead("unidad-"+u)} />}
    {lead && <><div className="scrim" onClick={() => setLead(null)} />
      <div className="modal"><LeadForm source={lead} onClose={() => setLead(null)} /></div></>}
  </main>;
}
