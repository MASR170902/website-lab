import { getAllPraktikum } from "@/lib/db";
import { PraktikumListView } from "@/components/sections/praktikum-views";

export const metadata = {
  title: "Practicum Documentation",
  description:
    "Documentation of laboratory practicum activities, learning modules, and sessions at PNS Laboratory, Telkom University Purwokerto.",
  alternates: { canonical: "/praktikum" },
};

export default function PraktikumPage() {
  const praktikumList = getAllPraktikum();
  return <PraktikumListView praktikumList={praktikumList} />;
}
