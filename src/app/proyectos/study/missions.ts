import {
  TbCalendarEvent,
  TbUsers,
  TbDeviceMobile,
  TbCash,
  TbPrinter,
  TbHeart,
  TbCode,
  TbBriefcase,
} from "react-icons/tb";
import type { Slug } from "./data";
type Stage = {
  title: string;
  detail: string;
  options?: string[];
  next?: string;
  badge: string;
  phase: string;
  move: string;
  link?: Slug | "menudigitales";
};
type Mission = {
  from: string;
  to: string;
  source: typeof TbUsers;
  target: typeof TbUsers;
  warning: string;
  stages: [Stage, Stage, Stage, Stage];
};
export function mission(
  slug: Slug,
  english: boolean,
  [first,second,third]: number[],
): Mission {
  const t = (es: string, en: string) => (english ? en : es);
  switch (slug) {
    case "denticita": {
      const slots = ["09:00", "11:30", "16:00"];
      const time = slots[first],
        confirmed = third === 0;
      return {
        from: t("Recepción", "Front desk"),
        to: t("Paciente", "Patient"),
        source: TbCalendarEvent,
        target: TbDeviceMobile,
        warning: t(
          "Simulación con datos ficticios. No se reserva una cita ni se envían mensajes.",
          "Simulation with fictional data. No appointment is booked or message sent.",
        ),
        stages: [
          {
            phase: t("Elige una hora", "Pick a slot"),
            badge: time,
            move: "scan",
            title: t("Martes · Consulta dental", "Tuesday · Dental visit"),
            detail: t(
              "Ana necesita una cita. Elige un horario disponible.",
              "Ana needs an appointment. Choose an available time.",
            ),
            options: slots,
            next: t("Agendar cita", "Book appointment"),
          },
          {
            phase: t("Cita agendada", "Visit booked"),
            badge: time,
            move: "ticket",
            title: t("Ana · Martes a las ", "Ana · Tuesday at ") + time,
            detail: t(
              "La cita está pendiente de confirmación. Abre el recordatorio que recibirá Ana en WhatsApp.",
              "The visit is awaiting confirmation. Open the reminder Ana will receive on WhatsApp.",
            ),
            next: t("Abrir recordatorio", "Open reminder"),
          },
          {
            phase: t("Recordatorio", "Reminder"),
            badge: time,
            move: "wave",
            title: t("Hola, Ana", "Hi, Ana"),
            detail:
              t(
                "Tu cita es el martes a las ",
                "Your appointment is on Tuesday at ",
              ) +
              time +
              t(". ¿Podrás asistir?", ". Can you make it?"),
            options: [
              t("Sí, confirmo", "I’ll be there"),
              t("Necesito cambiarla", "I need another time"),
            ],
            next: t("Responder a recepción", "Reply to the front desk"),
          },
          {
            phase: confirmed
              ? t("¡Confirmada!", "Confirmed!")
              : t("Cambio solicitado", "Change requested"),
            badge: confirmed ? "OK" : "↻",
            move: confirmed ? "party" : "spin",
            title:
              time +
              " · " +
              (confirmed
                ? t("Cita confirmada", "Appointment confirmed")
                : t("Por reagendar", "Needs rescheduling")),
            detail: confirmed
              ? t(
                  "Recepción ya ve la confirmación de Ana en la agenda del martes.",
                  "The front desk now sees Ana’s confirmation on Tuesday’s calendar.",
                )
              : t(
                  "Recepción ve que Ana necesita otro horario y puede contactarla para acordarlo.",
                  "The front desk sees that Ana needs a new time and can reach out to arrange it.",
                ),
          },
        ],
      };
    }
    case "vicoria": {
      const seats = [2, 1, 0][first];
      const total = 38 + seats;
      return {
        from: t("Invitado", "Guest"),
        to: t("Anfitriones", "Hosts"),
        source: TbHeart,
        target: TbUsers,
        warning: t(
          "Boda de ejemplo. Los nombres y el conteo son ficticios. Tu respuesta se queda en esta página.",
          "Sample wedding. Names and totals are fictional. Your reply stays on this page.",
        ),
        stages: [
          {
            phase: t("Tu invitación", "Your invitation"),
            badge: "RSVP",
            move: "wave",
            title: t("Paula y Sebastián", "Paula & Sebastián"),
            detail: t(
              "Tenemos dos lugares para ti. ¿Cuántas personas asistirán?",
              "We’ve saved two seats for you. How many will attend?",
            ),
            options: [
              t("Vamos dos", "Both of us"),
              t("Solo yo", "Just me"),
              t("No podré ir", "Can’t attend"),
            ],
            next: t("Revisar respuesta", "Review reply"),
          },
          {
            phase: t("Tu respuesta", "Your reply"),
            badge: "×" + seats,
            move: "ticket",
            title: [
              t("Asistiremos los dos", "We’ll both be there"),
              t("Iré sin acompañante", "I’ll come on my own"),
              t("No podré asistir", "I can’t attend"),
            ][first],
            detail:
              t(
                "La pareja recibirá una respuesta por esta invitación. Lugares que se suman a la lista",
                "The couple will receive one reply for this invitation. Seats added to the list",
              ) +
              " · " +
              seats,
            next: t("Enviar respuesta", "Send RSVP"),
          },
          {
            phase: t("Respuesta recibida", "Reply received"),
            badge: "+" + seats,
            move: "jump",
            title: t("Una respuesta nueva", "One new reply"),
            detail: t(
              "Ahora eres anfitrión. Ya había 38 lugares confirmados. Abre la lista para ver cómo quedó el conteo.",
              "Now you’re the host. There were 38 confirmed seats. Open the guest list to check the new total.",
            ),
            next: t("Ver lista de invitados", "View guest list"),
          },
          {
            phase: t("Lista al día", "List updated"),
            badge: String(total),
            move: "party",
            title: total + t(" lugares confirmados", " confirmed seats"),
            detail:
              t(
                "Antes había 38. Esta respuesta agregó ",
                "There were 38 before. This reply added ",
              ) +
              seats +
              t(
                seats === 1 ? " lugar." : " lugares.",
                seats === 1 ? " seat." : " seats.",
              ) +
              t(
                " La invitación ya no está pendiente.",
                " The invitation is no longer pending.",
              ),
          },
        ],
      };
    }
    case "merkurio": {
      const amount = [20, 30, 40][first],
        grams = amount * 25;
      const cash = [50, 100, 200][second],
        change = cash - amount;
      return {
        from: t("Caja", "Register"),
        to: t("Ticket", "Receipt"),
        source: TbCash,
        target: TbPrinter,
        warning: t(
          "Venta simulada en MXN. El precio es ilustrativo. No hay cobros ni impresiones reales.",
          "Simulated sale in MXN with a sample price. No real payment or printing.",
        ),
        stages: [
          {
            phase: t("Venta por importe", "Sell by price"),
            badge: "$" + amount,
            move: "scan",
            title: t("Jitomate · $40 por kilo", "Tomatoes · $40 per kilo"),
            detail:
              t(
                "Elige cuánto quiere gastar el cliente. Peso en la báscula",
                "Choose how much the shopper wants to spend. Weight on the scale",
              ) +
              " · " +
              grams +
              " g",
            options: ["$20", "$30", "$40"],
            next: t("Agregar a la venta", "Add to sale"),
          },
          {
            phase: t("Cobro en efectivo", "Cash payment"),
            badge: "$" + amount,
            move: "code",
            title: "Total · $" + amount + " MXN",
            detail:
              grams +
              t(
                " g de jitomate. Elige el billete que recibes.",
                " g of tomatoes. Choose the bill you receive.",
              ),
            options: ["$50", "$100", "$200"],
            next: t("Cobrar en efectivo", "Take cash"),
          },
          {
            phase: t("Venta registrada", "Sale recorded"),
            badge: "$" + change,
            move: "ticket",
            title: t("Cambio", "Change") + " · $" + change,
            detail:
              t("Recibiste $", "You received $") +
              cash +
              t(" por una venta de $", " for a sale of $") +
              amount +
              t(". Se descontaron ", ". Stock decreased by ") +
              grams +
              t(" g del inventario.", " g."),
            next: t("Imprimir ticket", "Print receipt"),
          },
          {
            phase: t("¡Ticket listo!", "Receipt ready!"),
            badge: "POS",
            move: "party",
            title: t("Ticket de venta", "Sales receipt"),
            detail:
              grams +
              t(" g de jitomate · Total $", " g of tomatoes · Total $") +
              amount +
              t(" · Efectivo $", " · Cash $") +
              cash +
              t(" · Cambio $", " · Change $") +
              change +
              " MXN",
          },
        ],
      };
    }
    case "ingen": {
      const sectors = [
        t("Clínica", "Clinic"),
        t("Tienda", "Shop"),
        t("Eventos", "Events"),
        t("Restaurante", "Restaurant"),
      ];
      const problems = [
        t("Coordinar citas y pacientes", "Coordinate visits and patients"),
        t("Cobrar y actualizar existencias", "Take payments and track stock"),
        t("Contar lugares confirmados", "Count confirmed seats"),
        t("Recibir pedidos desde un QR", "Take orders from a QR code"),
      ];
      const decisions = [
        t(
          "Una agenda que se conecta con la ficha de cada paciente.",
          "A calendar connected to each patient’s record.",
        ),
        t(
          "Una caja que acepta cantidades por peso o por importe.",
          "A register that accepts weight or price.",
        ),
        t(
          "Una invitación puede confirmar varios lugares a la vez.",
          "A single invitation can confirm multiple seats.",
        ),
        t(
          "Un menú web para los comensales y apps para el restaurante.",
          "A web menu for diners and apps for staff.",
        ),
      ];
      const projects = ["Denticita", "Merkurio", "Vicoria", "MenúDigitales"];
      const links = [
        "denticita",
        "merkurio",
        "vicoria",
        "menudigitales",
      ] as const;
      const code = ["DENT", "POS", "RSVP", "QR"][first];
      return {
        from: t("Negocio", "Business"),
        to: t("Proyecto", "Project"),
        source: TbBriefcase,
        target: TbCode,
        warning: t(
          "Este recorrido simula una consulta al estudio con proyectos de mi portafolio.",
          "This walkthrough simulates a studio inquiry using projects from my portfolio.",
        ),
        stages: [
          {
            phase: t("Elige un sector", "Choose a sector"),
            badge: "WEB",
            move: "scan",
            title: t("¿A qué te dedicas?", "What do you do?"),
            detail: t(
              "Elige tu sector para buscar un proyecto relacionado.",
              "Pick your industry to find a relevant project.",
            ),
            options: sectors,
            next: t("Definir el problema", "Define the problem"),
          },
          {
            phase: t("El problema", "The problem"),
            badge: "UX",
            move: "spin",
            title: sectors[first],
            detail: problems[first],
            next: t("Ver la decisión de diseño", "See the design decision"),
          },
          {
            phase: t("La decisión", "The decision"),
            badge: code,
            move: "code",
            title: t("Así lo resolvimos", "Our approach"),
            detail: decisions[first],
            next: t("Encontrar el proyecto", "Find the project"),
          },
          {
            phase: t("¡Caso encontrado!", "Project found!"),
            badge: code,
            move: "power",
            title: projects[first],
            detail: decisions[first],
            link: links[first],
          },
        ],
      };
    }
  }
}
