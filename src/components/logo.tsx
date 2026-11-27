import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <path d="M16 2.5C16 2.5 5.5 14 5.5 20.2a10.5 10.5 0 0 0 21 0C26.5 14 16 2.5 16 2.5Z" fill="hsl(var(--blood))" />
      <path
        d="M8.5 20h4l1.8-4 2.6 8 2-4h4.6"
        fill="none"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight", className)}>
      <LogoMark />
      ABDN–Kenya
    </span>
  );
}
