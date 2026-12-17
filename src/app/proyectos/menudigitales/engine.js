import { startStage } from "../robotStage";
import { saveDemo, takeDemo } from "@/arcade/session";
import { screens } from "./gallery";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const notice = $("#notice");
const en = document.documentElement.lang === "en";
let step = 0,
  view = 0,
  qty = [1, 0];
const saved = takeDemo();
if (saved && saved.view < screens.length && saved.choices.length === 2) {
  step = saved.step;
  view = saved.view;
  qty = saved.choices;
}
$(".lang").onclick = () =>
  saveDemo($(".lang").pathname, { step, view, choices: qty });
const t = (es, eng) => (en ? eng : es);
const icons = Object.fromEntries(
  all("#order-icons [data-icon]").map((el) => [el.dataset.icon, el.innerHTML]),
);
const items = ["Margarita", "Pepperoni"],
  prices = [159, 179];
const count = () => qty[0] + qty[1],
  money = (x) => "$" + x.toLocaleString(en ? "en-US" : "es-MX") + " MXN";
const verbs = () => [
  t("Enviar pedido", "Send order"),
  t("Aceptar pedido", "Accept order"),
  t("Marcar como listo", "Mark as ready"),
  t("Ver el caso real", "See the real case"),
];
const firstScene = [
  $("#pedido h2").firstChild.nodeValue,
  $("#pedido .lead").textContent,
];
function tellOrderStory(total) {
  const pizzas = items
    .flatMap((name, i) => (qty[i] ? [qty[i] + " " + name] : []))
    .join(t(" y ", " and "));
  const scenes = [
    firstScene,
    [
      t("Ahora tú recibes la comanda", "Now you’re behind the counter"),
      t(
        "Llegó el pedido #1042 para recoger. Comprueba que coincida con lo que elegiste y acéptalo para que la cocina pueda empezar.",
        "Pickup order #1042 just arrived. Check it against what you chose, then accept it so the kitchen can get started.",
      ),
    ],
    [
      t("Manos a la masa", "Time to make the pizza"),
      t(
        "En la comanda aparece" +
          (count() === 1 ? " " : "n ") +
          pizzas +
          ". Cuando " +
          (count() === 1 ? "la pizza salga" : "las pizzas salgan") +
          " del horno, marca el pedido como listo.",
        "The ticket reads " +
          pizzas +
          ". Once everything is out of the oven, mark the order as ready.",
      ),
    ],
    [
      t("¡Pedido listo!", "Order ready!"),
      t(
        "El pedido #1042 ya se puede recoger. En esta partida, el total fue de " +
          money(total) +
          ". Ahora veamos qué registró un restaurante real en 30 días.",
        "Order #1042 is ready for pickup. Your simulated total was " +
          money(total) +
          ". Now let’s look at 30 days of orders at a real restaurant.",
      ),
    ],
  ];
  $("#pedido h2").firstChild.nodeValue = scenes[step][0];
  $("#pedido h2 span").textContent = step === 3 ? "" : ".";
  $("#pedido .lead").textContent = scenes[step][1];
}
function order() {
  const total = qty.reduce((acc, v, i) => acc + v * prices[i], 0);
  tellOrderStory(total);
  const status = [
    "",
    t("Pedido recibido", "Order received"),
    t("Preparando", "Preparing"),
    t("Pedido listo", "Order ready"),
  ][step];
  $(".demo").classList.toggle("sent", step > 0);
  const top =
    step === 0
      ? '<div class="menuhead"><h3>La Leña Pizzería</h3><span>' +
        t("Para recoger · Menú de ejemplo", "Pickup · Sample menu") +
        "</span></div>"
      : '<div class="ticket"><h3>' +
        t("Pedido #1042", "Order #1042") +
        '</h3><div class="statusline">' +
        ["", icons.Receipt, icons.ChefHat, icons.CircleCheck][step] +
        status +
        " · " +
        t("Para recoger", "Pickup") +
        "</div></div>";
  const rows = items
    .map((name, i) => {
      if (step > 0)
        return qty[i]
          ? '<div class="line"><b>' +
              qty[i] +
              " × " +
              name +
              "</b><span>" +
              money(qty[i] * prices[i]) +
              "</span></div>"
          : "";
      const button = (d) =>
        '<button data-i="' +
        i +
        '" data-d="' +
        d +
        '" aria-label="' +
        (d < 0 ? t("Quitar", "Remove") : t("Agregar", "Add")) +
        " " +
        name +
        '" ' +
        (qty[i] + d < 0 || qty[i] + d > 9 ? "disabled" : "") +
        ">" +
        (d < 0 ? icons.Minus : icons.Plus) +
        "</button>";
      return (
        '<div class="dish"><img loading="lazy" src="/work/menudigitales/' +
        name.toLowerCase() +
        '.jpg" alt=""><div><b>' +
        name +
        "</b><small>" +
        money(prices[i]) +
        '</small></div><div class="count">' +
        button(-1) +
        "<output>" +
        qty[i] +
        "</output>" +
        button(1) +
        "</div></div>"
      );
    })
    .join("");
  $("#order").innerHTML =
    top +
    '<div class="receipt">' +
    rows +
    '<div class="total">Total <b>' +
    money(total) +
    '</b></div><button class="next" ' +
    (!count() ? "disabled" : "") +
    ">" +
    verbs()[step] +
    [icons.ArrowRight, icons.Checks, icons.CircleCheck, icons.ArrowDown][step] +
    "</button>" +
    (step
      ? '<button class="reset">' +
        icons.Refresh +
        "" +
        t("Reiniciar simulación", "Restart demo") +
        "</button>"
      : "") +
    "</div>";
}
$("#order").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  let focus = ".next";
  if (b.matches(".count button")) {
    const i = +b.dataset.i,
      d = +b.dataset.d;
    qty[i] += d;
    focus =
      '[data-i="' +
      i +
      '"][data-d="' +
      (qty[i] === 0 ? 1 : qty[i] === 9 ? -1 : d) +
      '"]';
    notice.textContent = items[i] + " × " + qty[i];
    act(d > 0 ? "jump" : "pulse");
  } else if (b.matches(".reset")) {
    step = 0;
    qty = [1, 0];
    act("scan");
    notice.textContent = t("Menú abierto", "Menu open");
  } else if (step < 3) {
    step++;
    if (!controller.paused && step === 1) {
      const dot = document.createElement("span");
      dot.className = "delivery";
      dot.innerHTML = icons.Receipt;
      $(".route").append(dot);
      dot.animate(
        [
          { left: "21%", opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { left: "72%", opacity: 1, offset: 0.84 },
          { left: "80%", opacity: 0 },
        ],
        { duration: 850, easing: "ease-in-out" },
      ).onfinish = () => dot.remove();
    }
    act(["", "ticket", "code", "party"][step]);
    notice.textContent = [
      "",
      t(
        "El restaurante recibió el pedido #1042",
        "The restaurant received order #1042",
      ),
      t("Pedido en preparación", "Order in preparation"),
      t("Pedido listo para recoger", "Order ready for pickup"),
    ][step];
  } else {
    location.hash = "impacto";
    return;
  }
  order();
  hud();
  $(focus).focus({ preventScroll: true });
  if (!controller.paused && b.matches(".next"))
    $("#order").animate(
      [{ clipPath: "inset(0 0 92% 0)" }, { clipPath: "inset(0)" }],
      { duration: 360, easing: "ease-out" },
    );
  if (b.matches(".next") || b.matches(".reset")) {
    // On short screens the story may fill the entire viewport above the ticket.
    if (matchMedia("(max-width:780px)").matches) {
      const ticket = $("#order");
      const room = innerHeight - $("aside").getBoundingClientRect().bottom;
      (ticket.offsetHeight < room ? ticket : $(focus)).scrollIntoView({
        block: "center",
        behavior: "instant",
      });
    } else {
      $("#pedido").scrollIntoView({ block: "start" });
    }
  }
};
function gallery() {
  const screen = screens[view];
  const { title } = screen[en ? "en" : "es"];
  all(".choices button").forEach((el, i) =>
    el.setAttribute("aria-pressed", i === view),
  );
  if ($("#screen").getAttribute("src") !== screen.src)
    $("#screen").src = screen.src;
  $("#screen").alt = t("Captura de ejemplo · ", "Sample screen · ") + title;
  all(".gallery [data-panel-active]").forEach((panel, i) => {
    panel.dataset.panelActive = String(i === view);
  });
}
all(".choices button").forEach(
  (b, i) =>
    (b.onclick = () => {
      view = i;
      gallery();
      act(["scan", "code", "ticket"][i]);
      hud();
    }),
);

const controller = startStage({
  getScene: () => ({
    step,
    demo: [
      t("Arma el pedido", "Build an order"),
      t("Pedido recibido", "Order received"),
      t("Preparando", "Preparing"),
      t("¡Pedido listo!", "Order ready!"),
    ][step],
    impact: t("1 restaurante", "1 restaurant"),
    action:
      step === 3
        ? t("Ver el caso real", "See the real case")
        : t("Ir al pedido", "Go to order"),
    lcd: [
      "QR",
      step === 0 ? "×" + count() : ["", "1042", "...", "OK"][step],
      "642",
      ["QR", "UI", "POS"][view],
      t("¡Hola!", "Hi!"),
    ],
  }),
});
const { act, hud, settings } = controller;
order();
gallery();
settings();
