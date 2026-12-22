const $ = (s) => document.querySelector(s),
  en = document.documentElement.lang === "en";
const sections = [...document.querySelectorAll("[data-scene]")];
const maps = [
  [
    "coloso",
    $("#sceneName").textContent,
    $("#sceneDetail").textContent,
    $("#scene").alt,
  ],
  [
    "vigia",
    en ? "A different silhouette" : "La silueta de La Vigía",
    en
      ? "I gave the Watcher a heavy shoulder and an uneven stride. Her violet pulse stands out against the green corridors. At half health she calls for reinforcements."
      : "A La Vigía le di un hombro más pesado que el otro y un paso asimétrico. El pulso violeta destaca en los pasillos verdes del hospital. Cuando pierde la mitad de la vida, llama refuerzos.",
    en
      ? "The Watcher inside the hospital."
      : "La Vigía en el pasillo del hospital.",
  ],
  [
    "cementerio",
    en ? "Hold your ground" : "Defender el reloj",
    en
      ? "In the cemetery I reversed the rule. Instead of escaping a circle, you have to stay inside it for 24 seconds. Step out and the clock stops until you return."
      : "En el cementerio invertí la regla del círculo. Ahora tienes que quedarte dentro durante 24 segundos. Si sales, el reloj se detiene hasta que vuelvas.",
    en
      ? "Three altars in the cemetery at midnight."
      : "Los altares del cementerio a medianoche.",
  ],
];
let active = 0;
function locationAt(i) {
  active = (i + maps.length) % maps.length;
  sections.forEach((btn, n) => btn.setAttribute("aria-pressed", n === active));
  const [image, name, desc, alt] = maps[active];
  $("#scene").alt = alt;
  $("#scene").src = "/experiments/victoria/" + image + ".jpg";
  $("#sceneName").textContent = name;
  $("#sceneDetail").textContent = desc;
}
sections.forEach((item, i) => (item.onclick = () => locationAt(i)));

const cuts = [...document.querySelectorAll("[data-time]")];
const video = $("#movie");
const notes = [
  $("#cutNote").textContent,
  ...(en
    ? [
        "I tested the camera with simple shapes. In the final build I fade any object that blocks Victoria from view until the camera clears it.",
        "I added Victoria’s model, ambulances and a shield. You can hear the rain come in.",
        "The zombies now have individual silhouettes. The trees frame the route to the hospital.",
        "The street reflects the lamps and the rain makes ripples around Victoria.",
      ]
    : [
        "Primero probé la cámara con formas simples. En el juego final, si un objeto tapa a Victoria, lo vuelvo transparente hasta que deja de estorbar.",
        "Integré el modelo de Victoria, las ambulancias y el escudo. Aquí se empieza a escuchar la lluvia.",
        "Los zombis ya tienen siluetas distintas. Los árboles enmarcan la ruta al hospital.",
        "Las farolas se reflejan en el suelo y la lluvia forma ondas alrededor de Victoria.",
      ]),
];
let previous = 0;
function highlight(i) {
  if (i === previous) return;
  previous = i;
  cuts.forEach((button, n) => button.setAttribute("aria-pressed", i === n));
  $("#cutNote").textContent = notes[i];
}
function playFrom(n) {
  if (n !== undefined) {
    video.currentTime = n * 3;
    highlight(n);
  }
  video.play().catch((e) => {
    if (e.name !== "AbortError") $("#start").hidden = false;
  });
}
cuts.forEach((b, i) => (b.onclick = () => playFrom(i)));
$("#start").onclick = () => playFrom(0);

video.onplay = () => ($("#start").hidden = true);
video.onended = () => ($("#start").hidden = false);
video.ontimeupdate = () =>
  highlight(Math.min(4, Math.floor(video.currentTime / 3)));
video.onerror = () => {
  $("#cutNote").textContent = en
    ? "Video unavailable. Reload the page to try again."
    : "No se pudo cargar el video. Recarga la página para reintentar.";
};
const movieVisibility = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting && !video.paused) video.pause();
});
movieVisibility.observe(video);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) video.pause();
});
