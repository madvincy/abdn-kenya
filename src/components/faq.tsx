import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/lib/config";

export function Faq() {
  return (
    <section id="faq" className="py-24 md:py-32">
      <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <h2 className="text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl">Questions about giving</h2>
        <Accordion type="single" collapsible className="border-t border-border">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
