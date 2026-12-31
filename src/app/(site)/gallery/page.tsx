import type { Metadata } from "next";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import { getGallery } from "@/lib/content";

export const metadata: Metadata = { title: "Gallery", description: "Screenshots and moments from the alliance." };

export default async function GalleryPage() {
  const images = await getGallery();
  return (
    <>
      <PageHeader kicker="Archive" title="Gallery" titleAr="المعرض" description="Victories, rallies and moments worth remembering." />
      <Section>
        {images.length ? (
          <GalleryGrid images={images} />
        ) : (
          <EmptyState icon={<Images className="size-5" strokeWidth={1.5} />} title="No images yet" message="Screenshots from battles and events will be added here." />
        )}
      </Section>
    </>
  );
}
