import { ArrowLeft } from "lucide-react";
import {
  getBrand,
  getCategoryLabel,
  productImage,
  type CatalogProduct,
} from "@/lib/catalog";

export function BrandTag({ brand }: { brand: CatalogProduct["brand"] }) {
  const b = getBrand(brand);
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold tracking-wide ring-1 ring-inset ${b.tagClass}`}
    >
      {b.label}
    </span>
  );
}

export default function ProductCard({
  product,
  onOpen,
}: {
  product: CatalogProduct;
  onOpen: (product: CatalogProduct, trigger: HTMLElement) => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:rounded-[1.25rem]">
      <div className="relative aspect-square bg-mist p-3 sm:p-5">
        <div className="absolute start-2 top-2 z-10 sm:start-3 sm:top-3">
          <BrandTag brand={product.brand} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={productImage(product)}
          alt={`${product.name}${product.variant ? ` ${product.variant}` : ""}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="hidden text-xs font-bold text-slate-400 sm:block">{getCategoryLabel(product.category)}</p>
        <h3 className="text-sm font-extrabold leading-snug text-brand-950 sm:mt-1.5 sm:text-base">
          {product.name}
          {product.variant && (
            <span className="block text-xs font-bold text-brand-600 sm:text-sm">{product.variant}</span>
          )}
        </h3>

        {product.sizes.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1 sm:mt-3 sm:gap-1.5" aria-label="נפחים זמינים">
            {product.sizes.map((size) => (
              <li
                key={size}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold sm:text-xs text-slate-600"
              >
                {size}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-2 hidden line-clamp-2 text-[13px] leading-6 text-slate-500 sm:block">{product.summary}</p>

        <div className="mt-auto pt-3 sm:pt-4">
        <button
          type="button"
          onClick={(e) => onOpen(product, e.currentTarget)}
          className="group/btn flex w-full items-center justify-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-extrabold sm:px-4 sm:py-2.5 sm:text-sm text-brand-700 transition-colors hover:bg-brand-600 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
        >
          <span className="sm:hidden">צפייה ופנייה</span>
          <span className="hidden sm:inline">צפייה במוצר ופנייה</span>
          <ArrowLeft
            className="hidden h-4 w-4 transition-transform duration-300 sm:block group-hover/btn:-translate-x-1"
            strokeWidth={2.4}
          />
        </button>
        </div>
      </div>
    </article>
  );
}
