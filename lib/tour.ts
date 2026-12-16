// Grafo del recorrido. Coordenadas de hotspots en % sobre la imagen (como Pocito, medido).
// Orientación tentativa según la descripción del recorrido: confirmar con el cliente.

export type Img = { src: string; w: number; h: number; alt: string };
export type Clip = { src: string; end?: number };
export type Hotspot = {
  x: number;
  y: number;
  label: string;
  /** Rotación de la flecha en el piso (grados; 0 = hacia el frente, 90 = derecha, 180 = atrás). */
  rot?: number;
  to?: string;
  clip?: Clip;
  info?: { img: Img; text: string };
  /** Abre el selector de unidades (plano). */
  plan?: boolean;
};
export type GalleryCat = { label: string; imgs: Img[] };
export type Scene = {
  id: string;
  title: string;
  group: string;
  img: Img;
  night?: Img;
  gallery?: GalleryCat[];
  hotspots: Hotspot[];
};

const im = (name: string, w: number, h: number, alt: string): Img => ({ src: `/img/${name}.webp`, w, h, alt });

const fachada = im('anden-fachada', 1920, 1080, 'Fachada restaurada de Andén con el volumen moderno encima');
const hall = im('anden8', 1500, 1080, 'Hall de ingreso con puerta vidriada y mueble de madera');
const escalera = im('anden4', 1200, 1080, 'Escalera de hormigón y madera con vitrales');
const recepcion = im('anden9', 1920, 1080, 'Recepción con letrero Andén y sillones amarillos');
const lounge = im('anden3', 1254, 1080, 'Lounge con sillón Chesterfield frente al patio');
const cafe = im('anden15', 1920, 1080, 'Café Andén con mesas y mural');
const pasillo = im('anden-pasillo', 1920, 1080, 'Pasillo de los departamentos con luz cálida');
const cerradura = im('anden14', 1080, 1080, 'Cerradura electrónica de la puerta');

export const scenes: Scene[] = [
  {
    id: 'calle',
    title: 'Calle',
    group: 'Inicio',
    img: fachada,
    hotspots: [
      { x: 41, y: 90, rot: 0, label: 'Ingresar', to: 'cafe' },
      { x: 50, y: 24, label: 'Explorar unidades', to: 'terraza-top', clip: { src: '/exterior/continuo/0-1.mp4' } },
    ],
  },
  {
    id: 'cafe',
    title: 'Café Andén',
    group: 'Recorrido',
    img: im('anden5', 1920, 1080, 'Salón del café con el cartel Andén'),
    hotspots: [
      { x: 58, y: 66, rot: 20, label: 'Bajar la escalera', to: 'pie' },
      { x: 90, y: 86, rot: 180, label: 'Salir a la calle', to: 'calle' },
    ],
  },
  {
    id: 'cafe-fotos',
    title: 'Café Andén',
    group: 'Planta baja',
    img: cafe,
    gallery: [
      {
        label: 'Café',
        imgs: [
          cafe,
          im('anden5', 1920, 1080, 'Salón del café con vitrales y comensales'),
          im('anden11', 1500, 1080, 'Café bajo techo de vidrio'),
          im('anden12', 1500, 1080, 'Mostrador con panadería'),
        ],
      },
    ],
    hotspots: [{ x: 74, y: 30, label: 'Volver al recorrido', to: 'cafe' }],
  },
  {
    id: 'hall',
    title: 'Ingreso',
    group: 'Recorrido',
    img: hall,
    hotspots: [
      { x: 30, y: 88, rot: -35, label: 'Ascensores', to: 'pasillo' },
      { x: 74, y: 88, rot: 180, label: 'Volver a la escalera', to: 'pie' },
    ],
  },
  {
    id: 'pie',
    title: 'Pie de escalera',
    group: 'Recorrido',
    img: im('anden-pie', 1500, 844, 'Pie de la escalera: a la derecha el ingreso, de frente el patio'),
    hotspots: [
      { x: 34, y: 86, rot: 70, label: 'Ingreso', to: 'hall' },
      { x: 17, y: 73, rot: -5, label: 'Patio y gradas', to: 'escalera' },
      { x: 18, y: 91, rot: 180, label: 'Subir al café', to: 'cafe' },
    ],
  },
  {
    id: 'escalera',
    title: 'Escalera',
    group: 'Recorrido',
    img: escalera,
    hotspots: [{ x: 70, y: 90, rot: 180, label: 'Volver a la escalera', to: 'pie' }],
  },
  {
    id: 'recepcion',
    title: 'Recepción',
    group: 'Recorrido',
    img: recepcion,
    hotspots: [
      { x: 24, y: 82, label: 'Lounge', to: 'lounge' },
      { x: 80, y: 46, label: 'Ascensores', to: 'pasillo' },
    ],
  },
  {
    id: 'lounge',
    title: 'Lounge',
    group: 'Recorrido',
    img: lounge,
    hotspots: [{ x: 64, y: 40, label: 'Patio y gradas', to: 'escalera' }],
  },
  {
    id: 'pasillo',
    title: 'Pasillo',
    group: 'Recorrido',
    img: pasillo,
    hotspots: [
      { x: 47, y: 55, rot: 0, label: 'Departamento', to: 'depto' },
      { x: 50, y: 89, rot: 180, label: 'Volver al hall', to: 'hall' },
      { x: 24, y: 42, label: 'Cerradura electrónica', info: { img: cerradura, text: 'Acceso sin llave a cada unidad.' } },
    ],
  },
  {
    id: 'depto',
    title: 'Departamento',
    group: 'Departamentos',
    img: im('anden7-8', 1254, 1080, 'Comedor y estar del departamento'),
    gallery: [
      {
        label: 'Estar',
        imgs: [
          im('anden7-8', 1254, 1080, 'Comedor y estar del departamento'),
          im('anden6', 1536, 1024, 'Estar amplio con ventanal'),
          im('anden7-11', 1254, 1080, 'Comedor con cocina integrada'),
          im('anden7-12', 1254, 1080, 'Estar con sofá y mesa'),
        ],
      },
      {
        label: 'Dormitorio',
        imgs: [
          im('anden7', 1920, 1080, 'Dormitorio con balcón'),
          im('anden7-2', 1254, 1080, 'Cama con vista al balcón'),
          im('anden7-3', 1254, 1080, 'Dormitorio y kitchenette'),
          im('anden7-5', 1254, 1080, 'Dormitorio con TV'),
          im('anden7-10', 1080, 1080, 'Habitación'),
        ],
      },
      {
        label: 'Cocina',
        imgs: [
          im('anden2', 1536, 1024, 'Cocina con barra'),
          im('anden10', 1500, 1080, 'Cocina completa'),
          im('anden7-4', 1254, 1080, 'Kitchenette'),
          im('anden7-6', 1254, 1080, 'Cocina con comedor'),
          im('anden7-7', 1254, 1080, 'Cocina con barra'),
          im('anden7-9', 1254, 1080, 'Cocina junto al ventanal'),
        ],
      },
      {
        label: 'Baño',
        imgs: [
          im('anden-bath', 1086, 1080, 'Baño con mueble'),
          im('anden-bath2', 1920, 1080, 'Baño completo'),
          im('andenbath-3', 1086, 1080, 'Baño'),
        ],
      },
    ],
    hotspots: [{ x: 50, y: 100, rot: 180, label: 'Volver al pasillo', to: 'pasillo' }],
  },
  {
    id: 'quincho',
    title: 'Quincho',
    group: 'Amenities',
    img: im('anden13', 1121, 1080, 'Quincho con parrilla y mesa larga'),
    hotspots: [],
  },
  {
    id: 'terraza',
    title: 'Terraza',
    group: 'Amenities',
    img: im('anden-roof', 1120, 1080, 'Terraza al atardecer con jacuzzi y guirnaldas'),
    night: im('anden-roof', 1120, 1080, 'Terraza al atardecer con jacuzzi y guirnaldas'),
    gallery: [
      {
        label: 'Panorámica',
        imgs: [
          im('anden-roof', 1120, 1080, 'Terraza al atardecer'),
          im('roof2', 1920, 1080, 'Terraza de día con el cerro de fondo'),
        ],
      },
    ],
    hotspots: [
      { x: 50, y: 12, label: 'Vista de arriba', to: 'terraza-top', clip: { src: '/clips/terraza-dron.mp4', end: 12.03 } },
    ],
  },
  {
    id: 'terraza-top',
    title: 'Planta tipo',
    group: 'Amenities',
    img: { src: '/exterior/continuo/1.webp', w: 1280, h: 720, alt: 'Planta tipo vista desde arriba' },
    hotspots: [],
  },
  {
    id: 'balcones',
    title: 'Fachada superior',
    group: 'Amenities',
    img: im('anden', 1122, 1080, 'Balcones de madera vistos desde abajo'),
    gallery: [
      {
        label: 'Balcones',
        imgs: [
          im('anden', 1122, 1080, 'Balcones de madera vistos desde abajo'),
          im('anden-16', 1920, 1080, 'Balcones y barandas'),
        ],
      },
    ],
    hotspots: [],
  },
];

// Variante de día de la terraza para el toggle Día/Noche.
export const terrazaDia = im('anden-roof2', 1086, 1080, 'Terraza de día con jacuzzi y el cerro');

export const byId: Record<string, Scene> = Object.fromEntries(scenes.map((s) => [s.id, s]));

export const menu: { label: string; to: string }[] = [
  { label: 'Inicio', to: 'calle' },
  { label: 'Recorrido', to: 'cafe' },
  { label: 'Fotos del café', to: 'cafe-fotos' },
  { label: 'Departamento', to: 'depto' },
  { label: 'Quincho', to: 'quincho' },
  { label: 'Terraza', to: 'terraza' },
  { label: 'Fachada superior', to: 'balcones' },
];

/**
 * Grafo de recorrido en video (como Pocito): cada tramo es un clip que se adelanta
 * (from → to) o se retrocede (to → from) con scroll, arrastre o hotspots.
 * El primer fotograma de un tramo es el último del anterior, así la toma es continua.
 */
export type Edge = { id: string; src: string; from: string; to: string };
export const EDGES: Edge[] = [
  { id: "calle-cafe", src: "/clips/calle-cafe.mp4", from: "calle", to: "cafe" },
  { id: "cafe-pie", src: "/clips/cafe-pie.mp4", from: "cafe", to: "pie" },
  { id: "pie-hall", src: "/clips/pie-hall.mp4", from: "pie", to: "hall" },
  { id: "pie-escalera", src: "/clips/pie-escalera.mp4", from: "pie", to: "escalera" },
  { id: "hall-pasillo", src: "/clips/hall-pasillo.mp4", from: "hall", to: "pasillo" },
];
export const edgeById: Record<string, Edge> = Object.fromEntries(EDGES.map((e) => [e.id, e]));
export const ROUTE_SCENES = new Set(EDGES.flatMap((e) => [e.from, e.to]));
/** Tramo que une dos escenas (en cualquier sentido), o el primero que toque `a` si no hay `b`. */
export function edgeFor(a: string, b?: string): Edge | undefined {
  return EDGES.find((e) => (b ? (e.from === a && e.to === b) || (e.to === a && e.from === b) : e.from === a || e.to === a));
}
