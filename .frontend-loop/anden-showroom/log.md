# Log — anden-showroom

## iter-1
- Captura 1440 y 390 (scroll_snapshots). Gap: en móvil la foto 16:9 quedaba diminuta y los hotspots se pisaban.
- Fix: foto a 66dvh con paneo horizontal (arranca centrada en los hotspots); hotspots dentro del propio frame.

## iter-2
- Recorrido completo con Playwright (`walk.py`, porque scroll_snapshots no hace clics): calle > hall > escalera > recepción > pasillo > depto (galerías) > menú > terraza > Día/Noche > lead. Todo navega.
- Gaps: 404 de favicon, indicador "N" de Next dev tapando la UI, selector ambiguo "Día" en el test.
- Fix: app/icon.svg, devIndicators:false, allowedDevOrigins con IP LAN.

## iter-3
- Mismo recorrido desktop + clip de la terraza + móvil: 0 errores de consola, 0 page errors.
- Lead POST OK (escribe .data/leads.ndjson, sin Odoo todavía).
- Evaluador independiente: NO se corrió (lo evaluó el mismo agente con capturas). ui-ux-analyzer apagado en plan.md.

## Pendiente (para ojo de Blas / cliente)
- Orientación y orden de ruta son tentativos (hotspots por % estimados).
- Un solo clip Kling (fachada > terraza). Faltan hall, recepción, pasillo > deptos (partitura E2-E4).
- Odoo: lead sin conectar.

## iter-4 a 6 (recorrido en video)
- Cambio de modelo: los clips no son transiciones sueltas, son tramos de un grafo que se adelantan/retroceden (scrub con rAF sobre currentTime, video all-intra -g 1). Hotspots, rueda, arrastre y flechas mueven el tiempo.
- Ruta corregida con la descripción de Blas: calle > 2ª puerta > café (anden5) > [escalera del fondo a la derecha (anden11) > bajada > hall/chesterfield (anden8) > gradas (anden4)] y [ascensores a la izquierda > pasillo]. anden3 = espacio contiguo abajo con vidrio hacia las gradas.
- Tramos: calle-cafe (K1), cafe-hall (S1+S2, pasa por anden11), hall-escalera (C3), cafe-pasillo (K3). Borradores 480p (v4_5_preview), reescalados a 1280x720 en ffmpeg.
- Error propio: el primer cafe-hall atravesaba la pared porque apuntaba mal; corregido usando anden11 como fotograma de unión.
- Móvil vertical: video a 62dvh (recorta costados) y hotspots en bandeja inferior.
- Recorrido completo sin errores de consola (walk.py, iter-6). Evaluador independiente: no corrido.
- Pendiente: anden3 como nodo, depth/paralaje en Blender para interiores sin clip, pasar borradores a 1080p, panorámica de terraza.

## iter-7/8 (2026-12-15)
- Botones de navegación → flechas de piso (chevrones en perspectiva, estilo Street View); chips solo para info y para el clip de terraza.
- Fachada nueva (generada con Kling image v4 a partir de la foto de atardecer + referencia de planta baja; es una reconstrucción, no foto real). calle→café rehecho con zoom a la 2ª puerta (E_in, 8 cr).
- Ruta: calle→café→pie de escalera→(ingreso | patio); ingreso→ascensores→pasillo. Quitados hall-escalera y cafe-pasillo. cafe-hall partido en cafe-pie + pie-hall.
- Nuevos clips: hall-pasillo (10 cr), pie-escalera (10 cr; primer frame = frame del aterrizaje del clip existente).
- Walk iter-8: 0 errores. Sin evaluador independiente. Pendiente: selector de unidades (wireframe), habitaciones, anden3, posiciones finas de flechas.
