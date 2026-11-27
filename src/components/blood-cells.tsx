"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * The hero's one bold moment: red cells drifting through the page.
 * Most are round discs; a few are crescent-shaped, the way red cells look in sickle cell disease.
 * Positions come from a seeded generator so server and client render identically.
 */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Cell {
  id: number;
  kind: "disc" | "sickle";
  size: number;
  top: number; // %
  startVw: number;
  duration: number;
  bob: number;
  spin: number;
  depth: number; // 0 near, 1 far
}

const rand = mulberry32(2609);
const CELLS: Cell[] = Array.from({ length: 22 }, (_, id) => {
  const kind: Cell["kind"] = id % 5 === 2 ? "sickle" : "disc";
  const depth = rand();
  return {
    id,
    kind,
    size: Math.round(46 + (1 - depth) * 86 + rand() * 18),
    top: Math.round(rand() * 92),
    startVw: Math.round(rand() * 120 - 15),
    duration: Math.round(70 + depth * 80 + rand() * 40),
    bob: 10 + rand() * 22,
    spin: (rand() > 0.5 ? 1 : -1) * (180 + Math.round(rand() * 180)),
    depth,
  };
});

function Defs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="cell-disc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#B3182B" />
          <stop offset="45%" stopColor="#D92D40" />
          <stop offset="100%" stopColor="#FF6F7C" />
        </radialGradient>
        <linearGradient id="cell-sickle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7B86" />
          <stop offset="100%" stopColor="#B3182B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CellShape({ kind, size }: { kind: Cell["kind"]; size: number }) {
  return kind === "disc" ? (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="url(#cell-disc)" />
      <ellipse cx="50" cy="50" rx="20" ry="17" fill="#9F1424" opacity="0.28" />
    </svg>
  ) : (
    <svg viewBox="0 0 100 100" width={size * 1.1} height={size * 1.1} aria-hidden="true">
      <path d="M78 8A42 42 0 0 0 78 92A60 60 0 0 1 78 8Z" fill="url(#cell-sickle)" />
    </svg>
  );
}

export function BloodCells() {
  const reduce = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Defs />
      {CELLS.map((c, i) => {
        const span = 135; // vw travelled per loop: -20vw to 115vw
        const firstLeg = (115 - c.startVw) / span;
        const style = {
          top: `${c.top}%`,
          opacity: 0.95 - c.depth * 0.5,
          filter: c.depth > 0.6 ? "blur(2.5px)" : undefined,
        };
        // On small screens only show the nearest cells so the headline stays readable.
        const visibility = i > 9 ? "hidden md:block" : "block";

        if (reduce) {
          return (
            <div key={c.id} className={`absolute left-0 ${visibility}`} style={{ ...style, transform: `translateX(${c.startVw}vw)` }}>
              <CellShape kind={c.kind} size={c.size} />
            </div>
          );
        }

        return (
          <motion.div
            key={c.id}
            className={`absolute left-0 ${visibility}`}
            style={style}
            initial={{ x: `${c.startVw}vw` }}
            animate={{ x: [`${c.startVw}vw`, "115vw", "-20vw", `${c.startVw}vw`] }}
            transition={{
              duration: c.duration,
              ease: "linear",
              repeat: Infinity,
              times: [0, firstLeg, Math.min(firstLeg + 0.0001, 0.9999), 1],
            }}
          >
            <motion.div
              animate={{ y: [0, -c.bob, 0], rotate: [0, c.spin] }}
              transition={{
                y: { duration: 7 + c.bob / 3, ease: "easeInOut", repeat: Infinity },
                rotate: { duration: c.duration * 0.6, ease: "linear", repeat: Infinity, repeatType: "loop" },
              }}
            >
              <CellShape kind={c.kind} size={c.size} />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
