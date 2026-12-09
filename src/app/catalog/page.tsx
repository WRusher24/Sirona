import type { Metadata } from "next";
import { Download, MessageSquareText } from "lucide-react";
import Link from "next/link";
import Reveal from "@/components/site/Reveal";
import { Eyebrow } from "@/components/site/ui";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import { CATALOG_PDF_URL, PRODUCTS } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "קטלוג מוצרים",
  description:
    "קטלוג מוצרי סירונה דטרגנטים: מותגי Glanz, Heidy ו-VIX — נוזלי כלים, שטיפת רצפות, אקונומיקה, סבונים ומוצרי ניקוי מקצועיים לתעשייה ולמוסדות. לפניות סיטונאיות וב2ב.",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product } = await searchParams;

  return (
    <>
      <section className="relative overflow-hidden bg-mist">
        <div className="bg-grid-light absolute inset-0" aria-hidden />
        <div className="absolute -top-24 -end-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-14 text-center sm:px-6 lg:px-8 lg:pb-16 lg:pt-20">
          <Reveal>
            <Eyebrow>קטלוג מוצרים • {PRODUCTS.length} מוצרים</Eyebrow>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.18] tracking-tight text-brand-950 sm:text-5xl lg:text-6xl">
              קטלוג המוצרים של סירונה
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-9 text-slate-600">
              מותגי Glanz, Heidy ו-VIX במגוון אריזות — לסופרמרקטים, רשתות, מפיצים, מוסדות ותעשייה.
              בחרו מוצר ופנו אלינו לקבלת הצעת מחיר סיטונאית.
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
        <CatalogBrowser initialSlug={product} />
      </section>
    </>
  );
}
