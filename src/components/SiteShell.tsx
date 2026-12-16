import Header from "./Header";
import Footer from "./Footer";
import { getCategories, getSiteSettings } from "@/lib/data";

export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()]);
  return (
    <>
      <Header categories={categories} settings={settings} />
      <main>{children}</main>
      <Footer categories={categories} settings={settings} />
    </>
  );
}
