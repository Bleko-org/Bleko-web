import SiteShell from "@/components/SiteShell";
import WishlistPageClient from "@/components/WishlistPageClient";

export const metadata = { title: "Favorites | BLEKO GALLERY" };

export default function WishlistPage() {
  return (
    <SiteShell>
      <WishlistPageClient />
    </SiteShell>
  );
}
