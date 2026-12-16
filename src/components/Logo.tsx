import Link from "next/link";

export default function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label="BLEKO GALLERY">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.png"
        alt="BLEKO GALLERY"
        className={`h-11 w-auto object-contain md:h-12 ${light ? "brightness-0 invert" : ""}`}
      />
    </Link>
  );
}
