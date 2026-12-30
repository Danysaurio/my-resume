// Public prices used by the comparisons. They are independent of Daniel's quotes.
export const priceCheckDate = "2026-12-30";
export const yast = {
  url: "https://yastdigital.com/agente-de-ia-para-whatsapp",
  setup: 9900,
  monthly: 2900,
};
export const loto = {
  url: "https://lotocreatives.com/servicios/automatizacion-con-ia/",
  setup: 15000,
  monthly: 2500,
};
export const nieto = {
  url: "https://soyjesusnieto.com/produccion-video-ia/",
  price: 3500,
};
export const pixelio = {
  url: "https://www.pixelio.mx/video-con-ia/",
  price: 15500,
  clips: 10,
};

export function firstYear(plan: { setup: number; monthly: number }) {
  return plan.setup + 12 * plan.monthly;
}

export const pesos = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
