import Catalog from "@/components/Catalog";
export default async function Category({ params }: { params: Promise<{ slug: string }> }) {
  return <Catalog slug={(await params).slug} />;
}
