const ink = "#071b37",
  white = "#fcffff",
  steel = "#a2bed8",
  steel2 = "#496484",
  yellow = "#ffdb48",
  red = "#ff5254",
  mint = "#45f6df";
const line = (d, col = ink, w = 6) =>
  '<path d="' +
  d +
  '" fill="none" stroke="' +
  col +
  '" stroke-width="' +
  w +
  '"/>';
const path = (d, col, w = 5) =>
  '<path d="' + d + '" fill="' + col + '" stroke-width="' + w + '"/>';
const box = (x, y, w, h, r, col, l = 5) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  col +
  '" stroke-width="' +
  l +
  '"/>';
const dot = (x, y, r, col, l = 5) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  col +
  '" stroke-width="' +
  l +
  '"/>';
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const g = (name, html) => '<g data-joint="' + name + '">' + html + "</g>";
const at = (x, y, angle, html) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") rotate(" +
  angle +
  ')">' +
  html +
  "</g>";
const shine = (x, y) =>
  line("M" + x + " " + y + "l12 -12m-1 16l7 -7", white, 5);
const chip = (x, y) =>
  at(
    x,
    y,
    0,
    path("M0 5l16 -6 -3 6 7 -1 -19 8Z M23 2l6 -3 -2 5 -5 1Z", steel2, 0) +
      line("M3 13l12 -5", white, 2) +
      dot(18, 12, 2, ink, 0),
  );
const pin = (x, y) =>
  dot(x, y, 7, steel, 3) +
  line("M" + (x - 3) + " " + (y + 3) + "l6 -6", ink, 2);
const sparkle = path(
  "M0 -25 Q3 -3 21 0 Q3 4 0 25 Q-4 3 -21 0 Q-3 -4 0 -25",
  yellow,
  3,
);
const heart = path(
  "M0 16 Q-30 -3 -15 -13 Q-7 -19 0 -9 Q10 -21 18 -10 Q26 -1 0 16",
  "#ff6291",
  3,
);
const colors = {
  base: ["#427df7", "#2051ae", "#7ddaff"],
  menudigitales: ["#f7f4e9", "#b7c9dc", red],
  denticita: ["#edffff", "#abcce3", "#37d9cc"],
  merkurio: ["#9255ef", "#542daf", "#ffc939"],
  vicoria: ["#ffe9d1", "#d2acbc", "#f55285"],
  ingen: ["#344a68", "#1b304e", mint],
};
function hat(id) {
  switch (id) {
    case "menudigitales":
      return (
        path(
          "M-108 -70L-110 -115C-184 -160 -114 -226 -60 -200C-25 -262 49 -245 69 -203C145 -224 169 -143 113 -115L108 -70Z",
          white,
          8,
        ) +
        path(
          "M-109 -126Q-77 -90 -61 -147Q-23 -106 13 -135Q70 -112 109 -144L105 -80H-102Z",
          "#d5e4f3",
          0,
        ) +
        line("M-57 -127l6 42 M53 -132l-7 46", steel, 7) +
        box(-128, -98, 256, 30, 14, red) +
        line("M-104 -89h67", white, 4)
      );
    case "denticita":
      return (
        box(-133, -124, 266, 58, 25, "#4de6d0", 7) +
        line("M-117 -82H112", "#0fa6a7", 12) +
        dot(0, -93, 51, steel2, 7) +
        dot(0, -93, 37, white) +
        dot(0, -93, 25, mint, 0) +
        line("M77 -95H107M92 -110v30", white, 10)
      );
    case "vicoria":
      return at(
        0,
        -97,
        -7,
        path("M-85 0L-105 -84Q0 -111 105 -84L86 0Z", "#372a55", 8) +
          path("M-92 -41H94V-8H-92Z", "#ff5581") +
          box(-137, -14, 274, 29, 15, "#58385c") +
          each(5, (i) =>
            dot(
              74 + 19 * Math.sin(i * 1.257),
              -34 + 19 * Math.cos(i * 1.257),
              16,
              "#ff89b2",
              3,
            ),
          ) +
          dot(74, -34, 12, yellow, 3),
      );
    case "merkurio":
      return (
        path("M-126 -72Q-135 -167 0 -154Q120 -154 126 -72Z", "#6d46e2", 8) +
        path(
          "M-126 -85L110 -94L164 -73Q120 -45 -10 -61L-126 -64Z",
          "#b682ff",
          6,
        ) +
        line("M-91 -81H93", yellow, 8) +
        each(3, (i) => line("M" + (i * 16 - 20) + " -103l13 -30", white, 8))
      );
    case "ingen":
      return [-1, 1]
        .map((k) =>
          at(
            83 * k,
            -99,
            21 * k,
            path("M-58 18L4 -106Q13 -119 23 -93L56 19Z", steel2, 8) +
              path("M-33 6L11 -69L34 6Z", mint, 4),
          ),
        )
        .join("");
    default:
      return g(
        "antenna",
        line("M0 -81v-81", ink, 15) +
          line("M-2 -82v-81", steel, 5) +
          dot(0, -172, 21, yellow, 7) +
          dot(-5, -180, 6, white, 0) +
          line("M-45 -171h-15m105 0h15M0 -211v-16", yellow, 6),
      );
  }
}
function tool(id, left) {
  if (id === "menudigitales") {
    if (left)
      return at(
        0,
        -25,
        -25,
        box(-26, -54, 52, 91, 12, white) +
          box(-30, -66, 60, 26, 12, steel) +
          box(-26, -30, 52, 33, 2, red, 0) +
          each(3, (i) => dot(-13 + i * 13, -55, 3, ink, 0)),
      );
    return (
      line("M-10 0L90 -8", ink, 26) +
      line("M-10 -3L90 -12", "#b76747", 13) +
      path("M32 -27H210Q199 28 67 19Q42 17 32 -27", "#3c526d", 7) +
      line("M41 -22h156", steel, 6) +
      g(
        "pizza",
        at(
          0,
          0,
          0,
          '<g transform="scale(1 .58)">' +
            dot(0, 0, 84, "#fc9537", 7) +
            dot(0, -6, 70, yellow, 3) +
            each(7, (i) =>
              dot(
                45 * Math.sin(i * 1.047),
                i === 6 ? -7 : 44 * Math.cos(i * 1.047) - 6,
                14,
                red,
                2,
              ),
            ) +
            each(4, (i) =>
              at(
                i % 2 ? 29 : -30,
                i < 2 ? -34 : 25,
                35,
                box(-6, -13, 12, 22, 5, "#159868", 1),
              ),
            ) +
            "</g>",
        ),
      )
    );
  }
  if (id === "denticita")
    return left
      ? at(
          0,
          -57,
          -10,
          path(
            "M0 -51C-76 -96 -63 -10 -49 12C-42 80 -19 91 -10 33Q1 -2 12 33C17 93 43 78 49 13C77 -53 47 -78 0 -51Z",
            white,
            7,
          ) +
            line("M-36 -30q4 -10 14 -9", "#77cbdc", 7) +
            at(46, -47, 0, sparkle),
        )
      : at(
          0,
          0,
          17,
          box(-11, -127, 22, 164, 8, steel) +
            box(-17, -62, 34, 99, 12, "#33d4c3") +
            dot(0, -142, 46, steel, 7) +
            dot(0, -142, 36, "#b7f1ff", 3) +
            shine(-18, -148),
        );
  if (id === "vicoria")
    return left
      ? at(
          0,
          0,
          -15,
          each(5, (i) =>
            at(
              0,
              0,
              i * 17 - 34,
              line("M0 24V-104", "#42a38a", 11) +
                dot(0, -105, 27, i % 2 ? "#ef4167" : "#ff97b9", 4) +
                dot(0, -105, 10, "#ac3459", 3),
            ),
          ) + box(-21, -17, 42, 30, 9, yellow),
        )
      : at(
          0,
          -41,
          8,
          box(-78, -57, 156, 115, 9, "#fff2d5") +
            g(
              "invite",
              box(-60, -47, 120, 90, 6, white) +
                line("M-35 -24H35M-25 -9h50", red, 4),
            ) +
            path("M-77 -45L0 2L77 -45V53H-77Z", "#bc3560") +
            path("M-75 54L0 -4L75 54Z", "#ff6996") +
            heart,
        );
  if (id === "merkurio")
    return left
      ? at(
          0,
          -40,
          -7,
          box(-61, -79, 122, 151, 9, yellow) +
            box(-54, -52, 108, 96, 4, white, 0) +
            each(11, (i) =>
              box(-45 + i * 8, -44, i % 3 ? 4 : 7, 62, 0, ink, 0),
            ) +
            line("M-39 31h76", ink, 5),
        )
      : at(
          0,
          -24,
          11,
          box(-18, -61, 36, 129, 10, ink) +
            box(-49, -101, 99, 72, 16, "#8756f3") +
            box(-50, -82, 70, 38, 7, ink) +
            line("M-42 -64H8", red, 10),
        );
  if (id === "ingen")
    return left
      ? g(
          "cube",
          at(
            0,
            -75,
            0,
            path("M0 -74L64 -38V36L0 75L-64 36V-38Z", "#14bfb8") +
              path("M0 -74L64 -38L0 0L-64 -38Z", "#99fff0") +
              path("M0 0L64 -38V36L0 75Z", "#118899") +
              line("M-23 98v18M0 95v38M23 98v18", mint, 9),
          ),
        )
      : at(
          0,
          -54,
          5,
          box(-85, -61, 170, 118, 11, ink) +
            box(-76, -51, 152, 95, 4, "#0b394c", 1) +
            line(
              "M-33 -22L-56 -3L-33 17M33 -22L56 -3L33 17M8 -29L-8 18",
              mint,
              9,
            ) +
            box(-98, 46, 196, 18, 7, steel),
        );
  return "";
}
export function art(id) {
  const [shell, shade, accent] = colors[id];
  const metal = (x, y, w, h, r) =>
    box(x, y, w, h, r, shade, 7) +
    box(x + 4, y + 3, w - 12, h - 19, r - 4, shell, 0);
  const eye = g(
    "eye",
    dot(0, 0, 63, white, 4) +
      g(
        "pupil",
        dot(0, 0, 45, "#1166a5") +
          dot(0, 0, 33, "#041426", 0) +
          dot(-14, -18, 13, white, 0) +
          dot(18, 11, 6, accent, 0),
      ),
  );
  const head = g(
    "head",
    box(-154, -35, 308, 77, 22, ink) +
      box(-155, -23, 311, 52, 15, accent, 5) +
      metal(-134, -102, 268, 207, 42) +
      line("M-117 -61Q-115 -84 -88 -84H-47", white, 7) +
      chip(-108, 64) +
      chip(85, -43) +
      pin(106, 63) +
      dot(0, 0, 84, ink, 6) +
      dot(0, 0, 75, steel2, 4) +
      line("M-68 -7A69 69 0 0 1 33 -61", accent, 6) +
      eye +
      hat(id) +
      (id === "denticita"
        ? box(-82, 54, 164, 55, 17, "#8be7e3") +
          line("M-58 71H58M-55 88H55", "#29aeb1", 5)
        : ""),
  );
  const leg = g(
    "legs",
    [-1, 1]
      .map((k) =>
        g(
          "leg" + k,
          g(
            "spring" + k,
            box(-21, 0, 42, 144, 8, ink) +
              each(
                5,
                (i) =>
                  box(-37, 12 + 24 * i, 74, 22, 10, steel, 4) +
                  line("M-21 " + (19 + 24 * i) + "h25", white, 4),
              ),
          ) +
            g(
              "shoe" + k,
              path("M-51 42V16Q-48 -21 0 -21Q48 -20 51 16V42Z", shell, 7) +
                box(-54, 28, 108, 24, 9, ink) +
                line("M-37 36H36", accent, 6) +
                shine(-32, 12) +
                chip(3, 8) +
                g(
                  "jet" + k,
                  path("M-24 54Q-8 126 0 137Q21 72 24 54Z", "#36deff", 0) +
                    path("M-12 54L0 102L12 54Z", white, 0),
                ),
            ),
        ),
      )
      .join(""),
  );
  const neck =
    g(
      "neck",
      box(-29, -76, 58, 82, 11, ink, 5) +
        box(-21, -66, 42, 64, 5, steel2, 0) +
        box(-16, -64, 10, 57, 4, white, 0) +
        box(-35, -53, 70, 15, 6, steel, 5) +
        box(-31, -31, 62, 10, 4, accent, 3) +
        line("M-17 -47H-4", white, 4),
    ) +
    box(438, 439, 84, 22, 9, ink, 5) +
    box(445, 441, 70, 10, 4, steel, 0) +
    line("M452 445H475", white, 3);
  const body =
    metal(380, 433, 200, 191, 33) +
    box(399, 470, 162, 95, 17, ink) +
    box(410, 481, 140, 73, 9, "#0a3148", 2) +
    line("M418 501v-10h17m110 39v13h-16", accent, 4) +
    '<text data-joint="lcd" x="480" y="530" stroke="none" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="36" fill="' +
    accent +
    '">DZ</text>' +
    each(3, (i) => line("M410 " + (578 + i * 10) + "h55", ink, 5)) +
    dot(539, 586, 10, accent, 4) +
    dot(509, 586, 7, yellow, 3) +
    chip(482, 599) +
    (id === "vicoria" || id === "menudigitales"
      ? path("M422 425L480 444L538 425V465L480 448L422 465Z", accent) +
        dot(480, 444, 16, accent)
      : "");
  const arms = [-1, 1]
    .map((k) =>
      g(
        "arm" + k,
        box(-26, 0, 52, 98, 22, steel) +
          dot(0, 0, 35, ink) +
          dot(0, 0, 21, accent, 3) +
          dot(-5, -7, 6, white, 0) +
          g(
            "fore" + k,
            metal(-33, -8, 66, 123, 28) +
              dot(0, 0, 24, steel2) +
              pin(0, 0) +
              box(-31, 64, 62, 20, 6, accent, 3) +
              chip(-20, 38) +
              box(-28, 98, 56, 48, 18, white, 4) +
              each(3, (i) =>
                box(
                  -26 + 18 * i,
                  128,
                  18,
                  id === "base" ? 38 : 24,
                  9,
                  white,
                  3,
                ),
              ) +
              dot(-k * 27, 125, 13, white, 4) +
              g(
                "tool" + k,
                tool(id, k < 0) +
                  (id === "merkurio"
                    ? k > 0
                      ? ""
                      : g(
                          "paper",
                          box(-40, -108, 80, 112, 4, white, 4) +
                            each(4, (i) =>
                              line("M-26 " + (-88 + i * 16) + "h49", steel2, 5),
                            ),
                        )
                    : ""),
              ),
          ),
      ),
    )
    .join("");
  return (
    '<g stroke="' +
    ink +
    '" stroke-linejoin="round" stroke-linecap="round">' +
    g(
      "root",
      leg +
        g(
          "torso",
          arms +
            neck +
            at(0, 75, 0, '<g transform="scale(1 .88)">' + body + "</g>") +
            head +
            (id === "merkurio"
              ? g("beam", line("M0 0H1", red, 4) + dot(1, 0, 0.02, white, 0))
              : ""),
        ) +
        g(
          "effects",
          each(10, (i) =>
            g(
              "fx" + i,
              id === "vicoria"
                ? heart
                : id === "merkurio"
                  ? dot(0, 0, 15, yellow, 3) + line("M0 -8V8", ink, 4)
                  : sparkle,
            ),
          ),
        ),
    ) +
    "</g>"
  );
}
