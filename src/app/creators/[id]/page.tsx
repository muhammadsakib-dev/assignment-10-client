import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiClientError } from "@/lib/03-api/api";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { isValidObjectId } from "@/lib/06-validations";
import type { PublicCreatorProfileData } from "@/types";
import { CreatorProfileView } from "./components";

interface CreatorPageProps {
  params: Promise<{ id: string }>;
}

const getCreatorProfile = cache(async (id: string) => {
  return serverApiFetch<PublicCreatorProfileData>(`/creators/${id}`, {
    revalidate: 30,
  });
});

export async function generateMetadata({
  params,
}: CreatorPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    return { title: "Creator Not Found — PixelMart" };
  }

  try {
    const { data } = await getCreatorProfile(id);
    const displayName =
      data.seller.sellerApplication?.storeName || data.seller.name;
    return {
      title: `${displayName} — Creator Storefront — PixelMart`,
      description:
        data.seller.sellerApplication?.storeDescription ||
        data.seller.bio ||
        `Browse approved digital assets by ${displayName} on PixelMart.`,
    };
  } catch {
    return { title: "Creator Not Found — PixelMart" };
  }
}

export default async function CreatorStorefrontPage({
  params,
}: CreatorPageProps) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    notFound();
  }

  let data: PublicCreatorProfileData;
  try {
    const res = await getCreatorProfile(id);
    data = res.data;
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      (error.statusCode === 404 || error.statusCode === 400)
    ) {
      notFound();
    }
    throw error;
  }

  return <CreatorProfileView data={data} />;
}
