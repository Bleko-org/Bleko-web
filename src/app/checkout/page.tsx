import SiteShell from "@/components/SiteShell";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata = { title: "Checkout | BLEKO GALLERY" };

export default function CheckoutPage() {
  return (
    <SiteShell>
      <CheckoutClient />
    </SiteShell>
  );
}
