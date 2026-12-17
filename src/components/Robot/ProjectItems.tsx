import { projectReactions } from "./projectReactions";
import { motion } from "framer-motion";
import { useState } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { getWork, workAssets } from "@/components/sections/Work/Values";

// Each bitmap is a project token from the Arcade prototype.
const icons = [
  [
    "111110001011111",
    "100010110010001",
    "101010010010101",
    "100010101010001",
    "111110101011111",
    "000000011000000",
    "101011110011101",
    "001100001010011",
    "111110101011010",
    "000000101000001",
    "111110001110110",
    "100010111010110",
    "101010100011001",
    "100010011100111",
    "111110101001100",
  ],
  [
    "00111000011100",
    "01111111111110",
    "11011111111111",
    "10111111111111",
    "10111111111111",
    "11111111111111",
    "01111111111110",
    "01111111111110",
    "00111100111100",
    "00111000011100",
    "00111000011100",
    "00111000011100",
    "00011000011000",
    "00001000010000",
  ],
  [
    "01111111111110",
    "01111111111110",
    "01100000000110",
    "01111111111110",
    "01100001100110",
    "01111111111110",
    "01100011100110",
    "01111111111110",
    "01100000000110",
    "01111111111110",
    "01111111111110",
    "01110111101110",
    "01100011000110",
  ],
  [
    "000000000000000",
    "000000000000000",
    "111111111111111",
    "110000000000011",
    "101100000001101",
    "100011000110001",
    "100000111000001",
    "100000010000001",
    "100011000110001",
    "101100000001101",
    "110000000000011",
    "111111111111111",
  ],
  [
    "000000001100000",
    "000000001100000",
    "000110011001100",
    "001100011000110",
    "011000011000011",
    "110000110000001",
    "110000110000001",
    "011000110000011",
    "001100110000110",
    "000110110001100",
    "000001100000000",
    "000001100000000",
  ],
];

const paths = icons.map((rows) =>
  rows
    .flatMap((line, y) =>
      [...line].map((c, x) =>
        c === "1" ? "M" + x + " " + y + "h1v1h-1z" : "",
      ),
    )
    .join(""),
);
export function ProjectToken({
  host,
  still,
}: {
  host: string;
  still: boolean;
}) {
  const index = workAssets.findIndex((item) => item.host === host);
  if (!paths[index]) return null;
  return (
    <motion.svg
      key={host}
      viewBox="-1 -1 17 17"
      fill="currentColor"
      aria-hidden="true"
      className="pointer-events-none absolute top-[24%] left-[3%] w-[14%]"
      style={{ color: projectReactions[host]?.[2] }}
      initial={still ? false : { opacity: 0, scale: 0.55, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.26, ease: "easeOut" }}
    >
      <path d={paths[index]} />
    </motion.svg>
  );
}

export function ProjectItems({
  active,
  still,
  onSelect,
}: {
  active: string;
  still: boolean;
  onSelect: (host: string) => void;
}) {
  const { t } = useTranslation();
  const [seen, setSeen] = useState<string[]>([]);
  if (!active) return null;
  if (!seen.includes(active)) setSeen([...seen, active]);
  const projects = getWork(t);
  const current = projects.findIndex((item) => item.host === active);
  if (current === -1) return null;
  return (
    <>
      <motion.div
        aria-hidden="true"
        key={active}
        className="absolute left-1/2 bottom-full mb-1 whitespace-nowrap text-sm -translate-x-1/2 text-[#b5d5f5]"
        initial={still ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        {t(
          seen.length === projects.length
            ? "robot.complete"
            : "robot.collection",
        )}{" "}
        · {seen.length}/{projects.length}
      </motion.div>
      {projects.map(({ title, host }, i) => (
        <button
          type="button"
          key={host}
          title={title}
          aria-label={title}
          aria-pressed={host === active}
          className="p-3 rounded-md aria-pressed:ring-1 ring-inset ring-current hover:bg-white/10"
          style={{
            color: seen.includes(host)
              ? projectReactions[host]?.[2]
              : "#819bb5",
          }}
          onClick={() => onSelect(host)}
        >
          <svg
            width="20"
            height="20"
            viewBox="-1 -1 17 17"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={paths[i]} />
          </svg>
        </button>
      ))}
    </>
  );
}
