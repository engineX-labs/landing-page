// Copy de la landing de Social Engine. Compartido con /llms.txt y el JSON-LD (`FAQPage`).

export const productName = "Social Engine";

export const pageTitle = "Social Engine · Entendé qué funciona en tus redes";

export const pageDescription =
  "Social Engine es la herramienta de engineX que lee las métricas de tu Instagram y tu TikTok y te dice qué publicaciones funcionan y qué repetir. Prueba gratuita de 7 días. Sumate a la lista de espera.";

/** Qué es engineX, para el JSON-LD y /llms.txt. */
export const companyDescription =
  "engineX crea productos de software para negocios que quieren crecer. Hoy se dedica a Social Engine.";

/** El botón que lleva a la app. En celular se ve solo «Probar»; el nombre accesible es el completo. */
export const ctaLabel = "Probar Social Engine";
export const ctaShortLabel = "Probar";

/** La barra de secciones: a la izquierda en escritorio, abajo en el celular. */
export const sectionLinks: readonly { href: string; label: string }[] = [
  { href: "#inicio", label: "Inicio" },
  { href: "#producto", label: "Producto" },
  { href: "#como-funciona", label: "Pasos" },
  { href: "#prueba", label: "Prueba" },
  { href: "#preguntas", label: "Preguntas" },
];

export const announcement = "Social Engine está en beta privada";
export const announcementLink = "Probalo";

/** Los verbos que se escriben en el título; el primero es el que queda fijo con movimiento reducido. */
export const heroVerbs = ["Entendé", "Compará", "Decidí", "Mejorá"] as const;

export const heroRest = "lo que funciona en tus redes";

/** Texto fijo del título para lectores de pantalla y buscadores. */
export const heroTitleText = `${heroVerbs[0]}, ${heroVerbs
  .slice(1, -1)
  .map((verb) => verb.toLowerCase())
  .join(", ")} y ${heroVerbs.at(-1)?.toLowerCase()} ${heroRest}`;

export const heroLead =
  "Conectás Instagram y TikTok y en un solo lugar ves qué funcionó, le preguntás a Fidel qué repetir y programás lo que sigue. Sin descifrar métricas.";

/** Los chips del hero: cada uno lleva a su escena del producto (`#escena-<clave>`). */
export const heroQuestions: readonly { label: string; href: `#escena-${SceneKey}` }[] = [
  { label: "Qué funcionó este mes", href: "#escena-detalle" },
  { label: "Mejor hora para publicar", href: "#escena-fidel" },
  { label: "Ideas para esta semana", href: "#escena-ideas" },
  { label: "Programar en Instagram y TikTok", href: "#escena-programar" },
];

/** El chat de demostración del hero (decorativo): la primera queda fija sin JavaScript. */
export const demoQuestions = [
  "¿Qué día me conviene publicar?",
  "¿Qué reel funcionó mejor este mes?",
  "¿Me va mejor en Instagram o en TikTok?",
] as const;

export const demoCaption = "Ejemplos de lo que le podés preguntar a tus métricas";

export const whatsappGreeting = "Hola engineX, quiero saber más sobre Social Engine.";

/** Las redes con las que conecta. Facebook no se nombra: solo es el login de Instagram. */
export const networks = ["Instagram", "TikTok"] as const;
export const networksTitle = "Funciona con tu Instagram y tu TikTok";

/** Sección del producto: la muestra de la app con capturas reales, escena por escena. */
export const productLead = "Así se ve la app por dentro, con los datos de una marca de ejemplo.";

export type SceneKey =
  | "conectar"
  | "calendario"
  | "fidel"
  | "detalle"
  | "ideas"
  | "programar"
  | "informe";

export interface Scene {
  key: SceneKey;
  title: string;
  text: string;
  /** Lo que te ahorrás con esa parte del producto. */
  saves: string;
  /** Texto alternativo de la captura real. El informe no tiene: muestra la pantalla de ejemplo. */
  alt?: string;
}

/** La muestra del producto al scrollear, en orden. Las capturas viven en `src/assets/capturas/`. */
export const scenes: readonly Scene[] = [
  {
    key: "conectar",
    title: "Conectás Instagram y TikTok y nos contás de tu negocio",
    text: "Conectás una red con la autorización oficial (la otra, cuando quieras) y respondés unas preguntas cortas sobre tu negocio. Con eso Fidel sabe a quién le hablás.",
    saves: "Te ahorrás configurar herramientas",
    alt: "Paso «Conectá tus redes» de Social Engine, con los botones para conectar Instagram y TikTok.",
  },
  {
    key: "calendario",
    title: "Tu mes en un solo calendario",
    text: "Lo que publicaste, lo que programaste y las ideas de Fidel, de Instagram y TikTok, en el mismo calendario.",
    saves: "Te ahorrás tener cada cosa en otro lado",
    alt: "Calendario del mes de Social Engine con publicaciones de Instagram y TikTok, ideas de Fidel y el chat de Fidel abierto al costado.",
  },
  {
    key: "fidel",
    title: "Le preguntás a Fidel y te responde con tus números",
    text: "Preguntás con tus palabras. Fidel contesta con los datos de tus cuentas y te lleva a la publicación que cita.",
    saves: "Te ahorrás horas descifrando métricas",
    alt: "Fidel responde qué publicación funcionó mejor en el mes, con el alcance y un link a la publicación citada.",
  },
  {
    key: "detalle",
    title: "Cada publicación, comparada con tu mediana",
    text: "Alcance, interacciones, en qué puesto quedó en el mes y la lectura de Fidel sobre por qué anduvo.",
    saves: "Te ahorrás adivinar qué funcionó",
    alt: "Detalle de un reel con su alcance y sus interacciones comparados con la mediana de la cuenta y el análisis de Fidel.",
  },
  {
    key: "ideas",
    title: "Ideas para la semana, con el copy listo",
    text: "Fidel propone día, hora, formato e idea de portada, con un copy que copiás o le pedís de nuevo.",
    saves: "Te ahorrás la hoja en blanco",
    alt: "Idea de publicación de Fidel con el día, la hora, el formato y el copy propuesto.",
  },
  {
    key: "programar",
    title: "Programás o publicás desde el mismo lugar",
    text: "Subís las fotos o el video, elegís Instagram o TikTok y lo dejás programado o lo publicás en el momento.",
    saves: "Te ahorrás saltar de una app a otra",
    alt: "Panel «Nueva publicación» con un carrusel de tres fotos para Instagram, el texto y la fecha de publicación.",
  },
  {
    key: "informe",
    title: "Informe semanal",
    text: "Una vez por semana te llegan tus 3 mejores publicaciones, la que peor funcionó y una recomendación concreta. Por correo o por WhatsApp.",
    saves: "Te ahorrás entrar a cada red a comparar números",
  },
];

/** Las escenas que muestran una captura real (todas menos el informe). */
export const CAPTURED_SCENES: readonly SceneKey[] = scenes
  .filter((scene) => scene.alt !== undefined)
  .map((scene) => scene.key);

export const howItWorks = [
  {
    title: "Conectá tus cuentas",
    text: "Autorizás tu Instagram y tu TikTok con la conexión oficial de cada red.",
  },
  {
    title: "Contanos de tu negocio",
    text: "Unas preguntas cortas para que Fidel sepa a quién le hablás.",
  },
  {
    title: "Preguntale a Fidel",
    text: "Ves qué funcionó y le preguntás lo que no entendés.",
  },
  {
    title: "Programá la semana",
    text: "Usás las ideas de Fidel y dejás todo programado en el calendario.",
  },
] as const;

export const benefitsTitle = "Lo que te ahorrás cada semana";

export const benefits = [
  {
    key: "time",
    title: "Tiempo",
    text: "No entrás a cada red a comparar números: Fidel te responde con tus datos y el informe te llega solo.",
  },
  {
    key: "order",
    title: "Orden",
    text: "Instagram y TikTok en un mismo calendario: lo publicado, lo programado y las ideas.",
  },
  {
    key: "process",
    title: "Proceso",
    text: "Ves qué funcionó, preguntás lo que no entendés y programás lo que sigue.",
  },
] as const;

/** La duración de la prueba gratis: la usan la sección, las preguntas, la descripción y Fidel. */
export const trialLength = "14 días";

export const trial = {
  title: `Probalo ${trialLength} sin costo`,
  text: `Entrás a la app y te anotás. Cuando abramos lugares tenés ${trialLength} con todas las funciones. Todavía no definimos el precio: cuando esté, lo publicamos acá.`,
  points: [
    `Prueba gratuita de ${trialLength}`,
    "Todas las funciones incluidas",
    "Precio en pesos, a definir",
  ],
} as const;

export const faqs: { question: string; answer: string }[] = [
  {
    question: "¿Qué es Social Engine?",
    answer:
      "Es la herramienta de engineX que lee las métricas de tu Instagram y tu TikTok y te dice qué funciona y qué repetir. Incluye un calendario con lo publicado y lo programado, a Fidel para preguntarle a tus métricas, ideas de posteo con el copy listo y un informe semanal.",
  },
  {
    question: "¿Con qué redes funciona?",
    answer: "Por ahora con Instagram y TikTok. No hay fecha confirmada para otras redes.",
  },
  {
    question: "¿Cuándo abre?",
    answer: `Estamos en beta privada. Tocá «${ctaLabel}», anotate desde la app y te escribimos apenas haya lugar.`,
  },
  {
    question: "¿Hay prueba gratuita?",
    answer: `Sí, de ${trialLength} y con todas las funciones. Cuando abramos lugares te avisamos por email cómo empezar.`,
  },
  {
    question: "¿Cuánto cuesta?",
    answer:
      "Todavía no está definido. Va a ser en pesos y lo vamos a publicar antes del lanzamiento.",
  },
  {
    question: "¿Publica por mí?",
    answer:
      "Solo lo que vos programás o publicás desde el calendario. Fidel propone ideas y copys, pero no publica nada por su cuenta.",
  },
  {
    question: "¿Es seguro conectar mi Instagram?",
    answer:
      "La conexión usa la autorización oficial de cada red. Solo se publica lo que vos programás o publicás desde la app, y no respondemos mensajes en tu nombre.",
  },
  {
    question: "¿Sirve para agencias?",
    answer:
      "Hoy está pensado para negocios que manejan sus propias cuentas. Si manejás varias marcas, escribinos por WhatsApp y lo conversamos.",
  },
];

export const closing = {
  title: "Probá Social Engine",
  text: "Entrás a la app, te anotás y te avisamos cuando abramos lugares.",
} as const;
