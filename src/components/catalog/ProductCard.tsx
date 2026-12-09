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
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-brand-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative flex aspect-[4/5] items-center justify-center bg-gradient-to-b from-mist to-white p-6">
        <div className="absolute start-4 top-4">
          <BrandTag brand={product.brand} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={productImage(product)}
          alt={`${product.name}${product.variant ? ` ${product.variant}` : ""}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold text-slate-400">{getCategoryLabel(product.category)}</p>
        <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-brand-950">
          {product.name}
          {product.variant && (
            <span className="block text-[15px] font-bold text-brand-600">{product.variant}</span>
          )}
        </h3>

        {product.sizes.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="נפחים זמינים">
            {product.sizes.map((size) => (
              <li
                key={size}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"
              >
                {size}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 line-clamp-2 text-sm leading-7 text-slate-600">{product.summary}</p>

        <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={(e) => onOpen(product, e.currentTarget)}
          className="group/btn flex w-full items-center justify-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-5 py-3 text-sm font-extrabold text-brand-700 transition-colors hover:bg-brand-600 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
        >
          צפייה במוצר ופנייה
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-x-1"
            strokeWidth={2.4}
          />
        </button>
        </div>
      </div>
    </article>
  );
}
