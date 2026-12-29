import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiClientError } from "@/lib/03-api/api";
import { serverApiFetch } from "@/lib/03-api/server-api";
import {
  getProductCategoryRef,
  type MarketplaceProduct,
  type ProductDetailResponse,
} from "@/types";
import { ProductDetailClient } from "./ProductDetailClient";

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;

  if (!OBJECT_ID_PATTERN.test(id)) {
    return { title: "Product Not Found — PixelMart" };
  }

  try {
    const { data } = await serverApiFetch<ProductDetailResponse>(
      `/products/${id}`,
    );
    return {
      title: `${data.product.name} — PixelMart`,
      description: data.product.shortDescription,
      openGraph: {
        title: data.product.name,
        description: data.product.shortDescription,
        images: data.product.thumbnail ? [data.product.thumbnail] : [],
      },
    };
  } catch {
    return { title: "Product Not Found — PixelMart" };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;

  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }

  let detailData: ProductDetailResponse;
  try {
    const response = await serverApiFetch<ProductDetailResponse>(
      `/products/${id}`,
    );
    detailData = response.data;
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      (error.statusCode === 404 || error.statusCode === 400)
    ) {
      notFound();
    }
    throw error;
  }

  const category = getProductCategoryRef(detailData.product);
  let relatedProducts: MarketplaceProduct[] = [];

  try {
    const relatedPath = category?.slug
      ? `/products?category=${encodeURIComponent(category.slug)}&limit=4`
      : "/products?limit=4";
    const relatedRes = await serverApiFetch<MarketplaceProduct[]>(relatedPath);
    relatedProducts = relatedRes.data
      .filter((item) => item._id !== detailData.product._id)
      .slice(0, 3);
  } catch {
    relatedProducts = [];
  }

  return (
    <ProductDetailClient
      initialProduct={detailData.product}
      initialReviews={detailData.reviews}
      relatedProducts={relatedProducts}
    />
  );
}
