import SiteShell from "@/components/SiteShell";
import { getCmsContent } from "@/lib/data";

export const metadata = { title: "About Us | BLEKO GALLERY" };

export default async function About() {
  const cms = await getCmsContent();
  return (
    <SiteShell>
      <section className="bg-gradient-to-br from-[#f7e8df] to-[#f1d9d3] py-14 text-center">
        <h1 className="container-x font-serif text-4xl">{cms.about.heading}</h1>
      </section>
      <div className="container-x max-w-3xl space-y-5 py-10 text-[15px] leading-relaxed text-ink/80">
        {cms.about.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="font-serif text-2xl text-maroon">{cms.about.closing}</p>
      </div>
    </SiteShell>
  );
}
