import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Reveal from "@/components/site/Reveal";
import { Eyebrow } from "@/components/site/ui";
import {
  BRANDS,
  brandHref,
  getProductBySlug,
  productImage,
  productsByBrand,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "קטלוג מוצרים",
  description:
    "קטלוג מוצרי סירונה דטרגנטים לפי מותג: Glanz, Heidy ו-VIX. לפניות סיטונאיות וב2ב.",
};

export default async function CatalogHubPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  // Keep old deep links (/catalog?product=slug) working.
  const { product } = await searchParams;
  const legacy = getProductBySlug(product);
  if (legacy) redirect(`${brandHref(legacy.brand)}?product=${legacy.slug}`);

  return (
    <>
      <section className="relative overflow-hidden bg-mist">
        <div className="bg-grid-light absolute inset-0" aria-hidden />
        <div className="absolute -top-24 -end-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-14 text-center sm:px-6 lg:px-8 lg:pb-16 lg:pt-20">
          <Reveal>
            <Eyebrow>קטלוג מוצרים</Eyebrow>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.18] tracking-tight text-brand-950 sm:text-5xl lg:text-6xl">
              בחרו מותג
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-9 text-slate-600">
              לכל מותג של סירונה יש קטלוג משלו. בחרו מותג כדי לעבור על המוצרים ולבקש הצעת מחיר סיטונאית.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-5 sm:grid-cols-3">
          {BRANDS.map((brand, i) => {
            const items = productsByBrand(brand.id);
            const previews = items.slice(0, 3);
            return (
              <Reveal key={brand.id} delay={i * 100}>
                <Link
                  href={brandHref(brand.id)}
                  className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-brand-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center justify-center gap-1 bg-mist px-4 py-6">
                    {previews.map((p) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={p.slug}
                        src={productImage(p)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-24 w-1/3 object-contain sm:h-28"
                      />
                    ))}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 dir="ltr" className="text-start text-3xl font-extrabold text-brand-950">
                      {brand.label}
                    </h2>
                    <p className="mt-1 text-sm font-bold text-brand-600">{brand.tagline}</p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{items.length} מוצרים</p>
                    <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-extrabold text-brand-700">
                      לקטלוג {brand.label}
                      <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
