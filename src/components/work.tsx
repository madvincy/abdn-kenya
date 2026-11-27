import { pillars } from "@/lib/config";

export function Work() {
  return (
    <section id="work" className="py-24 md:py-32">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl">
            A diagnosis is the start of the work, not the end of it.
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg text-muted-foreground">
            ABDN–Kenya is a community-based organisation registered under the Department of Social Development.
            We want a Kenya where people affected by blood disorders live healthy, dignified and empowered lives.
          </p>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {pillars.map((p) => (
            <li key={p.title} className="grid gap-1 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h3 className="text-xl font-bold tracking-tight">{p.title}</h3>
              <p className="text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
