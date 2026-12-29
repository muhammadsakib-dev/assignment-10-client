import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiClientError } from "@/lib/03-api/api";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type { PublicCreatorProfileData } from "@/types";
import { CreatorProfileView } from "./components";

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

interface CreatorPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CreatorPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    return { title: "Creator Not Found — PixelMart" };
  }

  try {
    const { data } = await serverApiFetch<PublicCreatorProfileData>(
      `/creators/${id}`,
    );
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
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }

  let data: PublicCreatorProfileData;
  try {
    const res = await serverApiFetch<PublicCreatorProfileData>(
      `/creators/${id}`,
    );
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
