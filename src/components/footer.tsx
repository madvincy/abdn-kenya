import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { nav, site } from "@/lib/config";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo className="text-white" />
          <p className="mt-5 max-w-[24rem] text-white/75">
            {site.name} is a community-based organisation registered under the Department of Social Development,
            Ministry of Labour and Social Protection, Republic of Kenya.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold">Contact</h3>
          <ul className="mt-4 space-y-3 text-white/80">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {site.location}
            </li>
            {site.phones.map((p) => (
              <li key={p.href} className="flex items-center gap-3">
                <Phone className="size-4 shrink-0" />
                <a href={p.href} className="underline-offset-4 hover:underline">
                  {p.label}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0" />
              <a href={`mailto:${site.email}`} className="break-all underline-offset-4 hover:underline">
                {site.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-white/80">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="underline-offset-4 hover:underline">
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                Facebook
              </a>
            </li>
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container py-6 text-sm text-white/60">
          © {new Date().getFullYear()} {site.name}. Donations are paid through Safaricom M-Pesa.
        </div>
      </div>
    </footer>
  );
}
