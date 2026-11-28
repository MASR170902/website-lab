import { notFound } from "next/navigation";
import { getPraktikumById } from "@/lib/db";
import { PraktikumDetailView } from "@/components/sections/praktikum-views";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(props: PageProps) {
  const { id } = await props.params;
  const item = getPraktikumById(id);
  if (!item) {
    return {
      title: "Documentation Not Found - PNS Lab",
    };
  }

  return {
    title: `${item.modul}: ${item.judul} - PNS Lab`,
    description: item.deskripsi.slice(0, 160),
  };
}

export default async function PraktikumDetailPage(props: PageProps) {
  const { id } = await props.params;
  const item = getPraktikumById(id);

  if (!item) {
    notFound();
  }

  return <PraktikumDetailView item={item} />;
}
