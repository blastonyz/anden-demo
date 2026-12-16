# Andén: showroom virtual (demo)

Brief: demo vivo de un showroom para el coliving Andén (cliente potencial vía Armando), siguiendo la técnica de Pocito (urbania3d) medida en la reingeniería: grafo de escenas con stills + clips cortos, hotspots en %, Día/Noche, menú lateral, galerías por ambiente, contacto con lead. Contenido y marca propios del cliente; nada de Pocito (textos, logo, imágenes, fuentes, código).

Modo: recrear técnica. Partitura: `showroom/partitura.json` (4 clips Kling, 24 s generados, reversos por ffmpeg).
Analizador (ui-ux-analyzer): no corre en este brief; legibilidad se comprueba a mano sobre las capturas.

Cliente, manda el brief. Dirección: coliving boutique, oscuro cálido con madera y amarillo de los sillones de recepción; Fraunces (títulos) + Manrope (UI).

Recorrido (orientación tentativa, a confirmar): calle → 2ª puerta (sin toldo) → hall → escalera a recepción → recepción → lounge / ascensores → pasillo → departamento. El café sale de la 1ª puerta. Terraza por clip desde la fachada.

Criterios:
1. Se entra por la calle y se llega a la terraza por un clip continuo (E1 v2) sin salto visible.
2. Cada escena navega por hotspots en % que caen sobre el elemento correcto en 1440 y 390 px.
3. El recorrido completo (calle a departamento) se puede hacer solo con clics y con teclado.
4. Día/Noche en la terraza con las dos fotos reales.
5. Galerías por ambiente (estar, dormitorio, cocina, baño) con miniaturas.
6. "Agendar visita" crea un lead (archivo local en demo) y valida datos.
7. Sin scroll de página, sin errores de consola a 1440 y 390 px; movimiento reducido respetado.

Supuestos: la terraza usa el clip E1 v2 en borrador 480p hasta generar el final; el CRM Odoo no está conectado; textos provisionales.
