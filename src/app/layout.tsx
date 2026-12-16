import type { Metadata } from "next";
import { Frank_Ruhl_Libre, Poppins } from "next/font/google";
import { Toaster } from "sonner";
import { StoreProvider } from "@/components/StoreProvider";
import "./globals.css";

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-frank-ruhl",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "BLEKO GALLERY | Beauty, Accessories & More",
  description: "Imitation jewellery, beauty essentials, hair accessories, craft materials, trendy accessories & gifts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${frankRuhl.variable} ${poppins.variable}`}>
      <body className="antialiased">
        <StoreProvider>{children}</StoreProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
