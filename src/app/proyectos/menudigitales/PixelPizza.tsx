const slice = [
  "....bbbbbbb....",
  "..bbooooooobb..",
  ".booyyyyyyyoob.",
  "booyyrryyryyoob",
  "booyyrryyrryoob",
  ".byyyyyyyyyyyb.",
  "..byryyrryyyb..",
  "..byryyrryryb..",
  "...byyyyyryb...",
  "...byrryyyyb...",
  "....byryryb....",
  "....byyyryb....",
  ".....byyyb.....",
  "......byb......",
  ".......b.......",
];
const palette = { b: "#04213e", o: "#ff9034", y: "#ffe765", r: "#ff4935" };
export default function PixelPizza() {
  return (
    <svg viewBox="0 0 15 15" shapeRendering="crispEdges">
      {slice.map((row, y) =>
        [...row].map((pixel, x) =>
          pixel === "." ? null : (
            <rect
              key={x}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={palette[pixel as keyof typeof palette]}
            />
          ),
        ),
      )}
    </svg>
  );
}
