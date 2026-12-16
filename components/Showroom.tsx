"use client";

import Vista360 from "./Vista360";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { byId, menu, terrazaDia, EDGES, ROUTE_SCENES, edgeById, edgeFor, type Edge, type Clip, type Hotspot, type Img, type Scene } from "@/lib/tour";
import LeadForm from "@/components/LeadForm";
import UnitPlan from "@/components/UnitPlan";

type Variant = "noche" | "dia";
type Playing = { clip: Clip; to: string; poster: string; returning?: boolean };

function pickImg(scene: Scene, variant: Variant, cat: number, idx: number): Img {
  if (scene.gallery) {
    const g = scene.gallery[Math.min(cat, scene.gallery.length - 1)];
    // En la terraza, el modo Día reemplaza la primera foto de la galería.
    if (scene.id === "terraza" && idx === 0) return variant === "dia" ? terrazaDia : g.imgs[0];
    return g.imgs[Math.min(idx, g.imgs.length - 1)];
  }
  return scene.img;
}

function Layer({ img, kind, focus = 0.5, children }: { img: Img; kind: "enter" | "exit" | "still"; focus?: number; children?: React.ReactNode }) {
  const pan = useRef<HTMLDivElement>(null);
  // En pantallas angostas la foto se recorre con el dedo: arrancamos centrados en los hotspots.
  useEffect(() => {
    const el = pan.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) * focus;
  }, [focus, img.src]);
  return (
    <div className={`layer ${kind === "still" ? "" : kind}`} aria-hidden={kind === "exit"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bg" src={img.src} alt="" />
      <div className="pan" ref={pan}>
        <div className="frame" style={{ ["--ar" as string]: img.w / img.h }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.src} alt={kind === "exit" ? "" : img.alt} />
          {children}
        </div>
      </div>
    </div>
  );
}

/** Tramos en video encadenados: se adelantan/retroceden con hotspots, scroll, arrastre y flechas. */
function RouteLayer({
  edge,
  start,
  target,
  onSnap,
  onReturn,
  locked,
  children,
}: {
  edge: Edge;
  start: "from" | "to";
  target: "from" | "to";
  locked: boolean;
  onSnap: (scene: string) => void;
  onReturn: () => void;
  children: React.ReactNode;
}) {
  const vids = useRef<Record<string, HTMLVideoElement | null>>({});
  const cur = useRef(0);
  const tgt = useRef(0);
  const shown = useRef(-1);
  const edgeRef = useRef(edge.id);
  const settledRef = useRef(true);
  const [settled, setSettled] = useState(true);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const drag = useRef<{ x: number; t: number; moved: boolean } | null>(null);

  const dur = () => vids.current[edgeRef.current]?.duration || 0;
  const endT = (w: "from" | "to") => (w === "to" ? dur() : 0);

  // Al cambiar de tramo o de destino: arranca donde corresponde y apunta al extremo pedido.
  useEffect(() => {
    clearTimeout(snapTimer.current);
    drag.current = null;
    if (edgeRef.current !== edge.id) {
      edgeRef.current = edge.id;
      cur.current = endT(start);
      shown.current = -1;
    }
    tgt.current = endT(target);
    const video = vids.current[edge.id];
    const initialize = () => {
      cur.current = endT(start);
      tgt.current = endT(target);
      shown.current = -1;
    };
    if (video && !video.duration) video.addEventListener("loadedmetadata", initialize, { once: true });
    return () => {
      clearTimeout(snapTimer.current);
      video?.removeEventListener("loadedmetadata", initialize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edge.id, start, target]);

  // Al terminar un regreso, recuperar el tramo anterior para seguir hacia atrás.
  useEffect(() => {
    if (settled && target === "from" && cur.current < 0.03 && tgt.current === 0 && start === "to") onReturn();
  }, [settled, target, start, onReturn]);

  const snap = useCallback(() => {
    const d = dur();
    const toEnd = tgt.current > d / 2;
    tgt.current = toEnd ? d : 0;
    const e = edgeById[edgeRef.current];
    onSnap(toEnd ? e.to : e.from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSnap]);

  const nudge = useCallback(
    (dt: number) => {
      tgt.current = Math.min(dur(), Math.max(0, tgt.current + dt));
      clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(snap, 260);
    },
    [snap],
  );

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const v = vids.current[edgeRef.current];
      const d = tgt.current - cur.current;
      if (Math.abs(d) > 0.005) {
        const speed = Math.min(2, Math.max(0.4, Math.abs(d) * 1.8));
        cur.current += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      } else cur.current = tgt.current;
      if (v && v.readyState > 1 && Math.abs(cur.current - shown.current) > 0.012) {
        v.currentTime = cur.current;
        shown.current = cur.current;
      }
      const length = v?.duration || 0;
      const atEnd = length > 0 && (cur.current < 0.03 || cur.current > length - 0.03);
      const s = Math.abs(tgt.current - cur.current) < 0.02 && atEnd;
      if (s !== settledRef.current) {
        settledRef.current = s;
        setSettled(s);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") nudge(0.9);
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") nudge(-0.9);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nudge, locked]);

  return (
    <div
      className="layer route"
      onWheel={(e) => nudge(e.deltaY * 0.004)}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, t: tgt.current, moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 6) d.moved = true;
        if (d.moved) {
          tgt.current = Math.min(dur(), Math.max(0, d.t - dx * 0.012));
          clearTimeout(snapTimer.current);
          snapTimer.current = setTimeout(snap, 260);
        }
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClickCapture={(e) => {
        if (drag.current?.moved) e.stopPropagation();
      }}
    >
      <div className="pan">
        <div className="frame" style={{ ["--ar" as string]: 16 / 9 }}>
          {EDGES.map((e) => (
            <video
              key={e.id}
              ref={(el) => {
                vids.current[e.id] = el;
              }}
              src={e.src}
              muted
              playsInline
              preload="auto"
              aria-label="Recorrido"
              style={{ opacity: e.id === edge.id ? 1 : 0 }}
            />
          ))}
          {settled && children}
        </div>
      </div>
    </div>
  );
}

export default function Showroom() {
  const [sceneId, setSceneId] = useState("calle");
  const [hist, setHist] = useState<string[]>([]);
  const [variant, setVariant] = useState<Variant>("noche");
  const [cat, setCat] = useState(0);
  const [idx, setIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(false);
  const [leadSrc, setLeadSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const infoDialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<Hotspot | null>(null);
  useEffect(() => {
    if (info?.info) infoDialog.current?.showModal();
  }, [info]);
  const [prev, setPrev] = useState<Img | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [route, setRoute] = useState<{ id: string; start: "from" | "to" }>({ id: "calle-cafe", start: "from" });

  const scene = byId[sceneId];
  useEffect(() => {
    if (sceneId === "terraza-top" && !playing) setUnitsOpen(true);
  }, [sceneId, playing]);
  const img = useMemo(() => pickImg(scene, variant, cat, idx), [scene, variant, cat, idx]);
  const lastImg = useRef(img);
  const finishing = useRef(false);

  useEffect(() => {
    if (lastImg.current.src !== img.src) {
      setPrev(lastImg.current);
      lastImg.current = img;
      const t = setTimeout(() => setPrev(null), 950);
      return () => clearTimeout(t);
    }
  }, [img]);

  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 1000);
    return () => clearTimeout(t);
  }, []);

  // Elige el tramo de video para ir de `from` a `to` (o el que toca `to` si se entra desde una foto).
  const routeTo = useCallback((from: string, to: string) => {
    if (!ROUTE_SCENES.has(to)) return;
    const e = (ROUTE_SCENES.has(from) && edgeFor(from, to)) || edgeFor(to);
    if (!e) return;
    const origin = ROUTE_SCENES.has(from) && edgeFor(from, to) ? from : to;
    setRoute({ id: e.id, start: e.from === origin ? "from" : "to" });
  }, []);

  const remember = useCallback((to: string) => {
    if (to === sceneId) return;
    setHist(h => h[h.length - 1] === to ? h.slice(0, -1) : [...h, sceneId]);
  }, [sceneId]);

  const commit = useCallback(
    (to: string) => {
      routeTo(sceneId, to);
      remember(to);
      setSceneId(to);
      setCat(0);
      setIdx(0);
      setInfo(null);
      setMenuOpen(false);
    },
    [sceneId, routeTo, remember],
  );

  const go = useCallback(
    (to: string, clip?: Clip) => {
      if (clip && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishing.current = false;
        setMenuOpen(false);
        setPlaying({ clip, to, poster: sceneId === "calle" ? "/exterior/continuo/0.webp" : img.src });
      } else commit(to);
    },
    [commit, img.src, sceneId],
  );

  const finishClip = useCallback(() => {
    if (finishing.current || !playing) return;
    finishing.current = true;
    const to = playing.to;
    setPlaying(null);
    if (playing.returning) {
      routeTo(sceneId, to);
      setHist(h => h.slice(0, -1));
      setSceneId(to);
      setCat(0);
      setIdx(0);
      setInfo(null);
    } else commit(to);
  }, [playing, commit, routeTo, sceneId]);

  const snapTo = useCallback((id: string) => {
    if (sceneId === id) return;
    remember(id);
    setSceneId(id);
    setInfo(null);
    setRoute(r => ({ ...r, start: edgeById[r.id].from === id ? "to" : "from" }));
  }, [sceneId, remember]);

  const resumePrevious = useCallback(() => {
    const previous = hist[hist.length - 1];
    if (!previous) return;
    const incoming = edgeFor(previous, sceneId);
    if (incoming?.to === sceneId && incoming.id !== route.id) {
      setRoute({ id: incoming.id, start: "to" });
    }
  }, [hist, sceneId, route.id]);

  const back = useCallback(() => {
    const last = hist[hist.length - 1];
    if (!last || playing) return;
    if (sceneId === "terraza-top" && last === "calle" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishing.current = false;
      setPlaying({ clip: { src: "/exterior/continuo/1-0.mp4" }, to: last, poster: img.src, returning: true });
      return;
    }
    routeTo(sceneId, last);
    setHist((h) => h.slice(0, -1));
    setSceneId(last);
    setCat(0);
    setIdx(0);
    setInfo(null);
  }, [hist, sceneId, routeTo, playing, img.src]);

  const step = useCallback(
    (d: number) => {
      if (!scene.gallery) return;
      const n = scene.gallery[Math.min(cat, scene.gallery.length - 1)].imgs.length;
      setIdx((i) => (i + d + n) % n);
    },
    [scene, cat],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setMenuOpen(false);
        setLeadOpen(false);
        setInfo(null);
        if (playing) finishClip();
      }
      if (menuOpen || leadOpen || playing || unitsOpen) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, leadOpen, playing, unitsOpen, step, finishClip]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  };

  const cats = scene.gallery;
  const thumbs = cats ? cats[Math.min(cat, cats.length - 1)].imgs : null;

  return (
    <main data-scene={sceneId}>
      <div className="stage">
        {ROUTE_SCENES.has(sceneId) ? (
          <RouteLayer
            edge={edgeById[route.id]}
            start={route.start}
            target={edgeById[route.id].to === sceneId ? "to" : "from"}
            onSnap={snapTo}
            onReturn={resumePrevious}
            locked={!!info || !!playing || unitsOpen || menuOpen || leadOpen}
          >
            {!playing && scene.hotspots.map((h) => <HotspotButton key={h.label} h={h} onGo={go} onInfo={setInfo} onPlan={() => setUnitsOpen(true)} />)}
          </RouteLayer>
        ) : (
          <>
            {prev && <Layer key={`x-${prev.src}`} img={prev} kind="exit" />}
            <Layer
              key={img.src}
              img={img}
              kind={introDone ? "enter" : "still"}
              focus={scene.hotspots.length ? scene.hotspots.reduce((a, h) => a + h.x, 0) / scene.hotspots.length / 100 : 0.5}
            >
              {!playing && sceneId !== "depto" &&
                scene.hotspots.map((h) => <HotspotButton key={h.label} h={h} onGo={go} onInfo={setInfo} onPlan={() => setUnitsOpen(true)} />)}
            </Layer>
          </>
        )}

        {info?.info && (
          <dialog ref={infoDialog} className="info-card" aria-label={info.label}
            onClose={() => setInfo(null)}
            onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
            <button className="btn info-close" aria-label="Cerrar información" onClick={() => infoDialog.current?.close()}>×</button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={info.info.img.src} alt={info.info.img.alt} />
            <p>{info.info.text}</p>
          </dialog>
        )}

        {playing && (
          <div className="clip">
            <video
              src={playing.clip.src}
              poster={playing.poster}
              autoPlay
              muted
              playsInline
              preload="auto"
              onTimeUpdate={(e) => {
                if (playing.clip.end && e.currentTarget.currentTime >= playing.clip.end) finishClip();
              }}
              onEnded={finishClip}
              onError={finishClip}
            />
            <button className="pill skip" onClick={finishClip}>
              Saltar
            </button>
          </div>
        )}
      </div>

      <div className="topbar" style={playing ? { display: "none" } : undefined}>
        <button className="pill" onClick={() => setMenuOpen(true)} aria-haspopup="dialog">
          <span aria-hidden>☰</span> Menú
        </button>
        <button className="pill" onClick={() => setUnitsOpen(true)}>
          Unidades
        </button>
        {hist.length > 0 && (
          <button className="btn" onClick={back} aria-label="Volver">
            ↩
          </button>
        )}
        <div className="chip title-chip">
          <small>{scene.group}</small>
          <strong>{scene.title}</strong>
        </div>
        <div className="spacer" />
        {sceneId === "terraza" && (
          <div className="chip switch" role="group" aria-label="Momento del día">
            <button aria-pressed={variant === "dia"} onClick={() => setVariant("dia")}>
              Día
            </button>
            <button aria-pressed={variant === "noche"} onClick={() => setVariant("noche")}>
              Noche
            </button>
          </div>
        )}
        <button className="btn" onClick={toggleFullscreen} aria-label="Pantalla completa">
          ⛶
        </button>
      </div>

      <div className="bottom" style={playing ? { display: "none" } : undefined}>
        {sceneId === "depto" && scene.hotspots.map(h => (
          <HotspotButton key={h.label} h={h} onGo={go} onInfo={setInfo} />
        ))}
        {cats && thumbs && (
          <div className="gal">
            {cats.length > 1 && (
              <div className="cats" role="group" aria-label="Ambientes">
                {cats.map((c, i) => (
                  <button
                    key={c.label}
                    className="pill cat"
                    aria-pressed={i === cat}
                    onClick={() => {
                      setCat(i);
                      setIdx(0);
                    }}
                  >
                    {c.label}
                  </button>
                ))}
                {sceneId === "depto" && <Vista360 />}
              </div>
            )}
            <div className="thumbs">
              {thumbs.map((t, i) => (
                <button key={t.src} className="thumb" aria-current={i === idx} aria-label={t.alt} onClick={() => setIdx(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="spacer" />
        <button className="pill primary cta" onClick={() => setLeadOpen(true)}>
          Agendar visita
        </button>
      </div>
      <p className="demo-tag">Demo · contenido provisional</p>

      {menuOpen && (
        <>
          <div className="scrim" onClick={() => setMenuOpen(false)} />
          <nav className="drawer" role="dialog" aria-label="Menú">
            <h2>Andén</h2>
            <p className="sub">Coliving · recorrido virtual</p>
            {menu.map((m) => (
              <button key={m.to} className="item" aria-current={sceneId === m.to} onClick={() => commit(m.to)}>
                {m.label}
              </button>
            ))}
            <button
              className="item"
              onClick={() => {
                setMenuOpen(false);
                setUnitsOpen(true);
              }}
            >
              Unidades
            </button>
            <button
              className="item"
              onClick={() => {
                setMenuOpen(false);
                setLeadSrc(null);
                setLeadOpen(true);
              }}
            >
              Contacto
            </button>
            <p className="foot">Demo de showroom virtual. Imágenes y textos provisorios.</p>
          </nav>
        </>
      )}

      {unitsOpen && (
        <UnitPlan
          bgPhoto={sceneId === "terraza-top" ? img.src : undefined}
          onClose={() => {
            setUnitsOpen(false);
            if (sceneId === "terraza-top" && hist[hist.length - 1] === "calle") back();
          }}
          onLead={(u) => {
            setLeadSrc(`unidad-${u}`);
            setLeadOpen(true);
          }}
        />
      )}

      {leadOpen && (
        <>
          <div className="scrim" onClick={() => setLeadOpen(false)} />
          <div className="modal">
            <LeadForm onClose={() => setLeadOpen(false)} source={leadSrc ?? sceneId} />
          </div>
        </>
      )}
    </main>
  );
}

function HotspotButton({
  h,
  onGo,
  onInfo,
  onPlan,
}: {
  h: Hotspot;
  onGo: (to: string, clip?: Clip) => void;
  onInfo: (h: Hotspot | null) => void;
  onPlan?: () => void;
}) {
  // Vive dentro de la misma caja que la imagen, así los % coinciden en cualquier pantalla.
  if (h.to && !h.clip) {
    // Flecha pegada al piso, estilo Street View: chevrones en perspectiva que "avanzan".
    return (
      <button
        className="floor-arrow" data-to={h.to}
        style={{ left: `${h.x}%`, top: `${h.y}%`, ['--rot' as string]: `${h.rot ?? 0}deg` }}
        aria-label={h.label}
        onClick={() => onGo(h.to!, h.clip)}
      >
        <span className="pad" aria-hidden>
          <svg viewBox="0 0 100 120" className="chev">
            <path d="M12 92 L50 62 L88 92" />
            <path d="M12 62 L50 32 L88 62" />
            <path d="M12 32 L50 2 L88 32" />
          </svg>
        </span>
        <span className="tag">{h.label}</span>
      </button>
    );
  }
  return (
    <button
      className="chip hotspot"
      style={{ left: `${h.x}%`, top: `${h.y}%` }}
      onClick={() => (h.plan ? onPlan?.() : h.to ? onGo(h.to, h.clip) : onInfo(h))}
    >
      <span className="dot" aria-hidden />
      {h.label}
    </button>
  );
}
