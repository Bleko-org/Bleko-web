import { Phone, Mail, Globe, MessageCircle, MapPin } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import ContactForm from "@/components/ContactForm";
import { getSiteSettings } from "@/lib/data";

export const metadata = { title: "Contact | BLEKO GALLERY" };

export default async function Contact() {
  const settings = await getSiteSettings();
  const rows = [
    [Phone, `+91 ${settings.phone}`, `tel:${settings.phone}`],
    [MessageCircle, "WhatsApp us", `https://wa.me/${settings.whatsapp}`],
    [Mail, settings.email, `mailto:${settings.email}`],
    [Globe, settings.instagram_handle, settings.instagram],
  ] as const;

  return (
    <SiteShell>
      <section className="bg-gradient-to-br from-[#f7e8df] to-[#f1d9d3] py-10">
        <div className="container-x">
          <h1 className="font-serif text-4xl">Contact Us</h1>
        </div>
      </section>
      <div className="container-x grid gap-8 py-10 md:grid-cols-2">
        <div className="space-y-3">
          {rows.map(([I, t, h]) => (
            <a
              key={t}
              href={h}
              target={h.startsWith("http") ? "_blank" : undefined}
              rel={h.startsWith("http") ? "noreferrer" : undefined}
              className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-maroon/5 transition hover:ring-maroon/25"
            >
              <I className="text-maroon" size={20} />
              <span>{t}</span>
            </a>
          ))}
          {settings.address && (
            <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-maroon/5">
              <MapPin className="text-maroon" size={20} />
              <span>{settings.address}</span>
            </div>
          )}
        </div>
        <ContactForm />
      </div>
    </SiteShell>
  );
}
