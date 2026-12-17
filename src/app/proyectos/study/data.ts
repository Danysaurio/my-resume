import { ingenArticle, type ProjectSlug } from "@/arcade/projects";
export type Slug = Exclude<ProjectSlug, "menudigitales">;
type Copy = [es: string, en: string];
type Screen = {
  file: string;
  label: Copy;
  title: Copy;
  body: Copy;
  size: [number, number];
};
export type Study = {
  intro: Copy;
  proof: Copy;
  stack: [Copy, string][];
  hero: [string, number, number, Copy];
  design: Copy;
  decision: Copy;
  screens: Screen[];
  demo: Copy;
  instructions: Copy;
  result: Copy;
  outcome: Copy;
  highlights: [Copy, Copy, string?][];
};
const web: [Copy, string] = [["Web", "Web"], "React · Next.js · TypeScript"];
export const studies: Record<Slug, Study> = {
  denticita: {
    intro: [
      "Diseñé la agenda de Denticita y desarrollé las interfaces que conectan recepción y consultorio. El reto era que cada persona pudiera retomar la atención de un paciente justo donde la dejó su compañero.",
      "I designed Denticita’s calendar and built the interfaces that connect the front desk with the treatment room. Each person needed to pick up a patient’s visit right where a teammate had left off.",
    ],
    proof: [
      "Cómo conectamos la cita con el expediente",
      "How we connected appointments with patient records",
    ],
    stack: [
      web,
      [["Agenda", "Calendar"], "FullCalendar"],
      [["Acceso", "Access"], "AWS Amplify · Cognito"],
    ],
    hero: [
      "hoy-celular.webp",
      780,
      1688,
      ["Agenda del día en Denticita", "Today’s appointments in Denticita"],
    ],
    design: [
      "Una cita, dos formas de verla",
      "One appointment, two ways to see it",
    ],
    decision: [
      "En recepción importa ver qué espacios quedan libres. Entre consultas importa saber quién sigue. Por eso diseñé una agenda por horarios para escritorio y una lista del día para el celular.",
      "At the front desk, the question is which slots are open. Between visits, it’s who’s next. I designed a time grid for desktop and a daily list for phones.",
    ],
    screens: [
      {
        file: "hoy-celular.webp",
        size: [780, 1688],
        label: ["Hoy", "Today"],
        title: ["Quién sigue", "Who’s next"],
        body: [
          "En el celular puse en primer plano la hora, el nombre y el estado de la cita. El equipo puede consultar el día mientras se mueve por la clínica.",
          "On a phone, the time, patient name and appointment status come first. Staff can check the day as they walk through the clinic.",
        ],
      },
      {
        file: "agenda-escritorio.webp",
        size: [1400, 902],
        label: ["Agenda", "Calendar"],
        title: ["Dónde hay espacio", "Finding an opening"],
        body: [
          "En escritorio aproveché el ancho para mostrar las citas en su horario. Así recepción puede comparar los huecos antes de ofrecer una hora.",
          "On desktop I used the extra width to lay visits out by time, so the front desk can compare openings before offering a slot.",
        ],
      },
      {
        file: "expediente-celular.webp",
        size: [780, 1688],
        label: ["Expediente", "Record"],
        title: ["El contexto del paciente", "Patient context"],
        body: [
          "Agrupé el historial, las citas y los pagos bajo la misma ficha. La identidad del paciente sigue visible al pasar de una tarea a otra.",
          "I grouped history, visits and payments under one patient record. The patient’s identity stays visible when switching tasks.",
        ],
      },
      {
        file: "odontograma-escritorio.webp",
        size: [1800, 1252],
        label: ["Odontograma", "Dental chart"],
        title: ["Una ficha visual", "A visual record"],
        body: [
          "Integramos el odontograma al expediente para que el equipo pueda consultar cada pieza junto al historial del paciente.",
          "We integrated the dental chart into the record so the team can review each tooth alongside the patient’s history.",
        ],
      },
    ],
    demo: ["De la agenda al recordatorio", "From calendar to reminder"],
    instructions: [
      "Reserva un horario en recepción. Después, responde al recordatorio como paciente y mira cómo cambia la agenda.",
      "Book a slot at the front desk. Then reply to the reminder as a patient and see the schedule update.",
    ],
    result: ["El equipo comparte la misma cita", "One visit across the team"],
    outcome: [
      "La cita que registra recepción acompaña al paciente durante la consulta. Diseñé los controles para que el equipo reconozca los mismos estados en el celular y en la computadora.",
      "The appointment booked by the front desk follows the patient into the treatment room. I designed consistent controls so staff recognize the same statuses on mobile and desktop.",
    ],
    highlights: [
      [
        ["Recepción", "Front desk"],
        ["Citas y confirmaciones", "Bookings and confirmations"],
      ],
      [
        ["Consultorio", "Treatment room"],
        ["Historial y odontograma", "History and dental chart"],
      ],
      [
        ["Administración", "Office"],
        ["Cobros por paciente", "Payments by patient"],
      ],
    ],
  },
  vicoria: {
    intro: [
      "En Vicoria diseñé y desarrollé invitaciones digitales y el panel donde los anfitriones organizan su evento. Tenía que cuidar tanto la primera impresión de la pareja como el conteo de invitados el día de la boda.",
      "At Vicoria I designed and built digital invitations and the dashboard hosts use to plan their event. The couple’s first impression mattered as much as an accurate guest count on the wedding day.",
    ],
    proof: [
      "Qué pasa después de confirmar asistencia",
      "What happens after a guest replies",
    ],
    stack: [
      web,
      [["Datos", "Data"], "Supabase"],
      [["Diseño", "Design"], "Framer Motion · Tailwind CSS"],
    ],
    hero: [
      "demo-boda-rosal.webp",
      420,
      748,
      [
        "Invitación de boda de la colección Rosal",
        "Wedding invitation from the Rosal collection",
      ],
    ],
    design: ["Cada pareja tiene su estilo", "Every couple has a style"],
    decision: [
      "Decidí separar lo que cambia de una boda a otra de lo que todos los invitados necesitan hacer. Cada colección tiene su propia tipografía y movimiento. La fecha, la ubicación y la confirmación siguen un recorrido familiar.",
      "I separated what changes from wedding to wedding from what every guest needs to do. Each collection has its own type and motion, while the date, location and RSVP follow a familiar flow.",
    ],
    screens: [
      {
        file: "demo-boda-rosal.webp",
        size: [420, 748],
        label: ["Rosal", "Rosal"],
        title: ["Una portada de papel", "A printed feel"],
        body: [
          "Usé el borde de la fotografía para pasar al fondo de papel. Así los nombres y la fecha tienen espacio propio en una pantalla pequeña.",
          "I blended the photo into a paper background to give the names and date their own space on a small screen.",
        ],
      },
      {
        file: "demo-boda-manhattan.webp",
        size: [420, 748],
        label: ["Manhattan", "Manhattan"],
        title: ["La ciudad como fondo", "A city backdrop"],
        body: [
          "En esta colección, los nombres se leen sobre la parte oscura del cielo. La fotografía ocupa la portada completa.",
          "Here the names sit against the darkest part of the sky so the photograph can fill the entire cover.",
        ],
      },
      {
        file: "demo-boda-como.webp",
        size: [420, 748],
        label: ["Como", "Como"],
        title: ["Del retrato a la fecha", "From portrait to date"],
        body: [
          "Enmarqué el retrato con la vegetación y reservé el espacio claro de la parte inferior para los datos del evento.",
          "I framed the portrait with greenery and reserved the light space at the bottom for the event details.",
        ],
      },
    ],
    demo: ["De la invitación a la lista", "From invitation to guest list"],
    instructions: [
      "Recibiste una invitación para dos. Responde y pasa al panel de los anfitriones para ver cuántos lugares deben reservar.",
      "You’ve received an invitation for two. Reply, then switch to the hosts’ dashboard to see how many seats they should reserve.",
    ],
    result: ["Una respuesta que cuenta", "Every reply counts"],
    outcome: [
      "Si una familia confirma tres lugares con una sola invitación, el panel de Vicoria registra una respuesta y tres asistentes. Así los anfitriones pueden organizar las mesas según el número de personas.",
      "If a family confirms three seats on one invitation, Vicoria counts one reply and three guests. That tells hosts how many seats to set at each table.",
    ],
    highlights: [
      [
        ["Pareja", "Couple"],
        ["Colecciones personalizables", "Customizable collections"],
      ],
      [
        ["Invitados", "Guests"],
        ["Confirmación desde el celular", "Mobile RSVPs"],
      ],
      [
        ["Anfitriones", "Hosts"],
        ["Asistencia en tiempo real", "Live attendance totals"],
      ],
    ],
  },
  merkurio: {
    intro: [
      "Desarrollé la interfaz de un punto de venta para comercios. Trabajé en la experiencia de caja en web y celular, desde buscar un producto hasta cobrar la venta e imprimir el ticket.",
      "I built the interface for a retail point of sale. I worked on the checkout experience on desktop and mobile, from finding an item to taking payment and printing a receipt.",
    ],
    proof: [
      "Cómo llevamos una venta de la pantalla al papel",
      "How a sale goes from screen to paper",
    ],
    stack: [
      web,
      [["UI", "UI"], "Mantine"],
      [["Servicios", "Services"], "Stripe · Tauri"],
    ],
    hero: [
      "mobile.png",
      664,
      664,
      ["Panel móvil de Merkurio", "Merkurio mobile dashboard"],
    ],
    design: [
      "Cuando el cliente pide por pesos",
      "When shoppers order by price",
    ],
    decision: [
      "En una tienda, alguien puede pedir veinte pesos de jitomate en lugar de medio kilo. Diseñamos la caja para aceptar ambas formas de vender y mantener el total a la vista, incluso en el celular.",
      "In a shop, someone might ask for twenty pesos’ worth of tomatoes instead of half a kilo. We designed checkout to support both ways of selling and keep the total visible, even on a phone.",
    ],
    screens: [
      {
        file: "merkurio-2.jpg",
        size: [1280, 900],
        label: ["Caja", "Checkout"],
        title: ["Por peso o por importe", "By weight or by price"],
        body: [
          "La calculadora permite partir del dato que da el cliente. La interfaz muestra la cantidad equivalente antes de agregarla a la venta.",
          "The calculator starts with the number the customer gives. It shows the equivalent quantity before adding it to the sale.",
        ],
      },
      {
        file: "mobile.png",
        size: [664, 664],
        label: ["Celular", "Mobile"],
        title: ["El negocio en el bolsillo", "A pocket-sized overview"],
        body: [
          "Adapté el panel a una columna. El dueño puede consultar las ventas del día sin ocupar la computadora de la caja.",
          "I adapted the dashboard to a single column so the owner can check daily sales without taking over the register.",
        ],
      },
      {
        file: "merkurio-pro.webp",
        size: [1672, 941],
        label: ["Ticket", "Receipt"],
        title: ["La última parte del cobro", "The last step at checkout"],
        body: [
          "Conectamos el punto de venta web con una aplicación de escritorio en Tauri que envía el ticket a la impresora térmica.",
          "We connected the web register to a Tauri desktop app that sends receipts to the shop’s thermal printer.",
        ],
      },
    ],
    demo: ["¿Me das $20 de jitomate?", "Can I get $20 worth of tomatoes?"],
    instructions: [
      "Ponte en caja con DZ-01. Elige el importe en pesos mexicanos, recibe el efectivo y entrega el cambio junto con el ticket.",
      "Take the register with DZ-01. Choose an amount in Mexican pesos, take cash and hand back the change with the receipt.",
    ],
    result: [
      "La venta termina en el mostrador",
      "The sale ends at the counter",
    ],
    outcome: [
      "Trabajé en la transición entre la web, el celular y el equipo de la tienda. El mismo cobro deja un registro de venta, actualiza las existencias y genera un comprobante para el cliente.",
      "I worked across the web app, mobile screens and store hardware. A single checkout records the sale, updates stock and produces a receipt for the customer.",
    ],
    highlights: [
      [
        ["Caja", "Checkout"],
        ["Venta por peso o importe", "Sales by weight or amount"],
      ],
      [
        ["Inventario", "Inventory"],
        ["Descuento de existencias", "Stock updates"],
      ],
      [
        ["Escritorio", "Desktop"],
        ["Impresión térmica con Tauri", "Thermal printing with Tauri"],
      ],
    ],
  },
  ingen: {
    intro: [
      "Fundé INGEN en Guadalajara. Al diseñar y desarrollar el sitio del estudio, tuve que explicar proyectos de software y marketing a personas que conocen su negocio, pero quizá nunca han contratado a un equipo técnico.",
      "I founded INGEN in Guadalajara. Designing and building our studio site meant explaining software and marketing projects to people who know their business but may never have hired a technical team.",
    ],
    proof: [
      "Cómo organicé el trabajo del estudio",
      "How I organized the studio’s work",
    ],
    stack: [
      web,
      [["Diseño", "Design"], "Tailwind CSS"],
      [["Editorial", "Content"], "Markdown · Remark"],
    ],
    hero: [
      "hero-mobile-720.webp",
      720,
      1279,
      ["Ilustración del sitio de INGEN", "Illustration from the INGEN website"],
    ],
    design: ["Primero, entender el negocio", "Start with the business"],
    decision: [
      "Para presentar el trabajo del estudio elegí mostrar qué necesita hacer quien visita cada sitio. Estas tres demos parten de preguntas distintas y muestran cómo adapté la jerarquía de la información a cada sector.",
      "I chose to present the studio’s work through what visitors need to do. These three concepts start with different questions and show how I adapted the information hierarchy to each industry.",
    ],
    screens: [
      {
        file: "ambar.jpg",
        size: [1440, 900],
        label: ["Clínica", "Clinic"],
        title: ["¿Dónde agendo una cita?", "Where can I book?"],
        body: [
          "En la propuesta para una clínica dental, el botón para agendar aparece junto al mensaje principal. La persona puede actuar en cuanto encuentra lo que busca.",
          "In this dental clinic concept, the booking button sits beside the main message. Patients can act as soon as they find what they need.",
        ],
      },
      {
        file: "hse.jpg",
        size: [1440, 900],
        label: ["Consultoría", "Consulting"],
        title: ["¿En qué me pueden ayudar?", "What can they help with?"],
        body: [
          "Para una consultora de riesgos, di prioridad a explicar la especialidad antes de ofrecer una conversación con el equipo.",
          "For a risk consultancy, I made the firm’s specialty clear before inviting visitors to speak with the team.",
        ],
      },
      {
        file: "analitika.jpg",
        size: [1440, 900],
        label: ["Laboratorio", "Laboratory"],
        title: [
          "¿Tienen el equipo que necesito?",
          "Do they have the equipment I need?",
        ],
        body: [
          "En la propuesta de laboratorio, organicé los accesos por tipo de solución para que el visitante pueda explorar el catálogo o pedir asesoría.",
          "For a laboratory supplier, I grouped links by solution so visitors can browse equipment or ask for advice.",
        ],
      },
    ],
    demo: ["Encuentra un proyecto con DZ-01", "Find a project with DZ-01"],
    instructions: [
      "Imagina que diriges un negocio. Elige qué necesitas resolver y explora cómo presentaría el equipo un ejemplo de su trabajo.",
      "Imagine you run a business. Pick a problem and explore how the team might present a relevant example of its work.",
    ],
    result: [
      "Un sitio que crece con el estudio",
      "A site that grows with the studio",
    ],
    outcome: [
      "Convertí las páginas de servicios, los proyectos y los artículos en formatos reutilizables. Así podemos publicar una nueva historia con su propio contenido sin diseñar la página desde cero.",
      "I built reusable layouts for services, projects and articles. That lets us publish a new story with its own content without redesigning the page from scratch.",
    ],
    highlights: [
      [
        ["Portafolio", "Portfolio"],
        ["Casos por tipo de proyecto", "Work by project type"],
      ],
      [
        ["Publicación", "Publishing"],
        ["Artículos en Markdown", "Articles in Markdown"],
        ingenArticle,
      ],
      [
        ["Desarrollo", "Development"],
        ["Componentes reutilizables", "Reusable components"],
      ],
    ],
  },
};
