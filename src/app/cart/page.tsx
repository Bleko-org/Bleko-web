import SiteShell from "@/components/SiteShell";
import CartPageClient from "@/components/CartPageClient";

export const metadata = { title: "Shopping Bag | BLEKO GALLERY" };

export default function CartPage() {
  return (
    <SiteShell>
      <CartPageClient />
    </SiteShell>
  );
}
