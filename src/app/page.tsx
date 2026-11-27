import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Work } from "@/components/work";
import { Give } from "@/components/give";
import { Regions } from "@/components/regions";
import { Team } from "@/components/team";
import { Faq } from "@/components/faq";
import { Footer } from "@/components/footer";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Work />
        <Give />
        <Regions />
        <Team />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
