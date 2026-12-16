# Andén · Producción del exterior

## Evidencia del recorrido público de Pocito

Revisión en Chrome, 16 de diciembre de 2026. https://pocito.urbania3d.app/

- Portada con video de 93,5 s. Al pulsar Ingresar observamos otro video de 4,04 s. Al terminar, la vista de conjunto ofrece áreas, zoom, día y noche y búsqueda de unidades. No quedó un elemento video en el DOM en ese estado.
- Torre 2 activa una toma de 4 s y deja controles 3D/2D y pisos. El archivo empieza con Firefly_Single_continuous_shot._Forward_dolly_slight_descent. Entre las solicitudes aparecen también nombres relativos a una órbita de 180 grados de radio y altura constantes, reverso, video_ComfyUI_00001 y video_ComfyUI_00002.
- La nomenclatura sugiere generación o procesamiento en distintas herramientas. Una descarga puede ser una precarga. No identifica el modelo, nodos de ComfyUI, tipo de control, software de geometría ni coste. No hay base para atribuir toda la experiencia a un único generador.

## Cómo producir y sustituir una transición

En /exterior los cuatro estados son fachada, terraza, vista aérea y planta. Se ensaya el patrón de decisión y transición con material propio. Los tramos duran 5,79, 6,08 y 3,79 s. El visor pide una dirección por vez. La planta reutiliza UnitPlan y las consultas usan LeadForm. En / queda la versión anterior.

Para reconstruir el corte desde web ejecutar python app/exterior/preparar.py con FFmpeg instalado. Sobrescribe los archivos derivados de public/exterior. El máster calle-plano.mp4 tiene 374 cuadros a 24 fps. Se comparten los cuadros 0, 138, 283 y 373 en las dos direcciones. Si cambia el montaje actualizar frames y las etiquetas de page.tsx. Conservar el máster fuera de los archivos derivados. La señalización de unidades es demostrativa.

## Próxima prueba de producción

Priorizar 0-1. La fachada frontal de calle-cafe y la oblicua de calle-plano son cámaras distintas. Elegir una sola portada antes de integrar ambas rutas. Solicitar al estudio una vista intermedia del coronamiento, corte y planta de cubierta o modelo de arquitectura para fijar alturas y retranqueos. Sin esas referencias, el cruce no es verificable.

1. Fijar una cámara de salida y otra de llegada. Guardar sus imágenes originales, lente, orientación, altura y recorte. Proyectar el mismo edificio en una vista intermedia justo encima de la cornisa. Validar conteo de balcones y orden de oclusión antes de generar.
2. Preparar dos pruebas con los mismos extremos. Una con imágenes inicial y final por segmento, otra con guía de movimiento del modelo y profundidad si la herramienta la acepta. Mantener la vertical, evitar órbita y zoom simultáneos. Comparar a igual duración y resolución. No asumir que Firefly o ComfyUI aportan por sí solos control geométrico.
3. En Resolve revisar en ambas direcciones a velocidad real y cuadro por cuadro la baranda, los toldos, los balcones, los reflejos y la línea de cubierta. Si se deforma la geometría, recortar antes del fallo y usar un corte motivado al detalle de la terraza. El salto de cubierta a planta representa un cambio de modo de visualización, no una cámara que atraviesa una losa real.
4. Aprobar por tramo. Registrar intentos, créditos y minutos de corrección por segundo aceptado. Regenerar solo el tramo fallido y su reverso. Revisar el centro útil vertical por separado para móvil, especialmente la piscina y el selector. El recorte central actual no sustituye la dirección de cámara vertical.
## Versión continua

La ruta activa ahora tiene dos estados, fachada y planta. Los cuatro estados descritos arriba corresponden a la prueba anterior. No ejecutar preparar.py para el montaje continuo. Las referencias numeradas, el original de Kling 4.0 de 10 segundos a 720p (100 créditos), la dirección de cámara y los scripts se guardan en showroom/_kling/ascenso-continuo-v1. Desde esa carpeta, ejecutar python montar.py y python producir.py montaje.mkv. Copiar MP4 y WebP de continuo a web/public/exterior/continuo. Se usan los cuadros 0 a 179 del nuevo ascenso y 281 a 373 del máster calle-plano, a 24 fps. Reverso local sin generación adicional. La transición al plano es una ilustración comercial.
