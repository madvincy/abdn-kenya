"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BloodCells } from "@/components/blood-cells";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/config";

export function Hero() {
  const reduce = useReducedMotion();

  // One orchestrated entrance for the whole hero; the rest of the page stays still until used.
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.12, delayChildren: 0.1 } },
  };
  const item = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_85%_10%,hsl(246_70%_26%)_0%,hsl(var(--ink))_60%)]" />
      <div className="absolute inset-0 -z-10">
        <BloodCells />
      </div>
      {/* Keeps the headline legible while cells pass behind it. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/55 to-transparent md:from-ink/80 md:via-ink/40" />

      <div className="container flex min-h-[100svh] flex-col justify-center pb-28 pt-32">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-[40rem]">
          <motion.p variants={item} className="mb-5 text-base font-medium text-white/80">
            Afyatrial Blood Disorders Network, Uasin Gishu
          </motion.p>
          <motion.h1
            variants={item}
            className="text-[2.75rem] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-7xl"
          >
            {site.tagline}
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/85">
            We support people and families living with sickle cell disease and haemophilia through education,
            advocacy, counselling and help finding the right care.
          </motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="blood" size="lg">
              <a href="#give">Donate with M-Pesa</a>
            </Button>
            <Button asChild variant="onDark" size="lg">
              <a href="#work">See our work</a>
            </Button>
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduce ? 0 : 1.2, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 hidden w-[min(1200px,100%-2.5rem)] -translate-x-1/2 md:block"
        >
          <span className="ml-auto block max-w-[24rem] border-l-2 border-blood pl-4 text-sm leading-relaxed text-white/75">
            Healthy red cells are round and flexible. In sickle cell disease some turn rigid and crescent-shaped,
            and can block small blood vessels.
          </span>
        </motion.p>
      </div>
    </section>
  );
}
