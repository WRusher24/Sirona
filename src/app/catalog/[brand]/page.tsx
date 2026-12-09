import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Download, MessageSquareText } from "lucide-react";
import Reveal from "@/components/site/Reveal";
import { Eyebrow } from "@/components/site/ui";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import {
  BRANDS,
  CATALOG_PDF_URL,
  getBrandById,
  productsByBrand,
} from "@/lib/catalog";

export function generateStaticParams() {
  return BRANDS.map((b) => ({ brand: b.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const brand = getBrandById((await params).brand);
  if (!brand) return {};
  return {
    title: `קטלוג ${brand.label}`,
    description: `קטלוג מוצרי ${brand.label} מבית סירונה דטרגנטים: ${brand.description}`,
  };
}

export default async function BrandCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ brand: string }>;
  searchParams: Promise<{ product?: string }>;
}) {
  const brand = getBrandById((await params).brand);
  if (!brand) notFound();
  const { product } = await searchParams;
  const count = productsByBrand(brand.id).length;

  return (
    <>
      <section className="relative overflow-hidden bg-mist">
        <div className="bg-grid-light absolute inset-0" aria-hidden />
        <div className="absolute -top-24 -end-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-10 text-center sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
          <nav aria-label="פירורי לחם" className="mb-8 flex justify-center">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 transition-colors hover:text-brand-700"
            >
              <ArrowRight className="h-4 w-4" />
              קטלוג מוצרים — כל המותגים
            </Link>
          </nav>
          <Reveal>
            <Eyebrow>
              {brand.tagline} • {count} מוצרים
            </Eyebrow>
          </Reveal>
          <Reveal delay={100}>
            <h1
              dir="ltr"
              className="mx-auto mt-6 text-5xl font-extrabold leading-[1.1] tracking-tight text-brand-950 sm:text-6xl lg:text-7xl"
            >
              {brand.label}
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
              {brand.description}
            </p>
          </Reveal>
          <Reveal delay={300}>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <MessageSquareText className="h-5 w-5" />
                בקשת הצעת מחיר
              </Link>
              <a
                href={CATALOG_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-base font-bold text-brand-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50"
              >
                <Download className="h-4.5 w-4.5" />
                הורדת הקטלוג המלא (PDF)
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <CatalogBrowser brand={brand.id} initialSlug={product} />
      </section>
    </>
  );
}
