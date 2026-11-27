import { advisors, committee } from "@/lib/config";

function People({ title, people }: { title: string; people: { role: string; name: string }[] }) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-tight">{title}</h3>
      <dl className="mt-5 divide-y divide-border border-y border-border">
        {people.map((p) => (
          <div key={p.name} className="grid gap-0.5 py-3.5 sm:grid-cols-[1fr_1.2fr] sm:gap-6">
            <dt className="font-semibold">{p.name}</dt>
            <dd className="text-muted-foreground">{p.role}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Team() {
  return (
    <section id="team" className="border-t border-border bg-card py-24 md:py-32">
      <div className="container">
        <h2 className="max-w-[40rem] text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl">
          Run by a committee, guided by clinicians.
        </h2>
        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-20">
          <People title="Management committee" people={committee} />
          <People title="Medical advisors" people={advisors} />
        </div>
      </div>
    </section>
  );
}
