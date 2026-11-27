"use client";

import { motion, useReducedMotion } from "framer-motion";
import { expansionCounties, partners, primaryRegion } from "@/lib/config";

export function Regions() {
  const reduce = useReducedMotion();

  return (
    <section id="regions" className="py-24 md:py-32">
      <div className="container">
        <h2 className="max-w-[46rem] text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl">
          Based in Ainabkoi, building care networks across western and northwestern Kenya.
        </h2>

        <div className="mt-14 grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Where we work now</h3>
            <p className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight">{primaryRegion}</p>

            <h3 className="mt-12 text-sm font-semibold text-muted-foreground">Who we work with</h3>
            <ul className="mt-3 space-y-2.5 text-base">
              {partners.map((p) => (
                <li key={p} className="border-l-2 border-blood pl-4">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Where we are expanding</h3>
            <motion.ul
              className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-3"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } }}
            >
              {expansionCounties.map((c) => (
                <motion.li
                  key={c}
                  variants={{
                    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                  }}
                  className="border-b border-border py-4 font-display text-xl font-bold tracking-tight sm:text-2xl"
                >
                  {c}
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}
