"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { PackageSearch, RotateCcw, Search } from "lucide-react";
import {
  BRANDS,
  CATEGORIES,
  PRODUCTS,
  getProductBySlug,
  productTitle,
  type BrandId,
  type CatalogProduct,
  type CategoryId,
} from "@/lib/catalog";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";

type BrandFilter = BrandId | "all";
type CategoryFilter = CategoryId | "all";

function pill(active: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-bold sm:px-4 sm:py-2 sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 ${
    active
      ? "border-brand-600 bg-brand-600 text-white shadow-sm"
      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
  }`;
}

export default function CatalogBrowser({ initialSlug }: { initialSlug?: string }) {
  const [brand, setBrand] = useState<BrandFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [openSlug, setOpenSlug] = useState<string | null>(
    getProductBySlug(initialSlug) ? (initialSlug as string) : null
  );
  const triggerRef = useRef<HTMLElement | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const matches = useCallback(
    (p: CatalogProduct, b: BrandFilter, c: CategoryFilter) => {
      if (b !== "all" && p.brand !== b) return false;
      if (c !== "all" && p.category !== c) return false;
      if (!normalizedQuery) return true;
      const haystack = `${productTitle(p)} ${p.summary} ${p.barcode ?? ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    },
    [normalizedQuery]
  );

  const visible = useMemo(
    () => PRODUCTS.filter((p) => matches(p, brand, category)),
    [matches, brand, category]
  );

  // Pill counts reflect the *other* active filter, so users see what they will get.
  const brandCount = (id: BrandFilter) =>
    PRODUCTS.filter((p) => matches(p, id, category)).length;
  const categoryCount = (id: CategoryFilter) =>
    PRODUCTS.filter((p) => matches(p, brand, id)).length;

  const open = (product: CatalogProduct, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setOpenSlug(product.slug);
    window.history.replaceState(null, "", `/catalog?product=${product.slug}`);
  };

  const close = useCallback(() => {
    setOpenSlug(null);
    window.history.replaceState(null, "", "/catalog");
    triggerRef.current?.focus();
  }, []);

  const reset = () => {
    setBrand("all");
    setCategory("all");
    setQuery("");
  };

  const openProduct = getProductBySlug(openSlug);
  const filtersActive = brand !== "all" || category !== "all" || normalizedQuery !== "";

  return (
    <>
      {/* ---------------------------------------------------------- filters */}
      <div className="rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חיפוש מוצר לפי שם, ריח או ברקוד…"
            aria-label="חיפוש מוצר"
            className="input-base"
            style={{ paddingInlineStart: "3rem" }}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
          <fieldset>
            <legend className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-slate-400">
              מותג
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={brand === "all"}
                onClick={() => setBrand("all")}
                className={pill(brand === "all")}
              >
                הכל
              </button>
              {BRANDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={brand === b.id}
                  onClick={() => setBrand(b.id)}
                  className={pill(brand === b.id)}
                >
                  <span dir="ltr">{b.label}</span>
                  <span className="text-xs opacity-70">{brandCount(b.id)}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-slate-400">
              קטגוריה
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={category === "all"}
                onClick={() => setCategory("all")}
                className={pill(category === "all")}
              >
                כל הקטגוריות
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={category === c.id}
                  onClick={() => setCategory(c.id)}
                  className={pill(category === c.id)}
                >
                  {c.label}
                  <span className="text-xs opacity-70">{categoryCount(c.id)}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      {/* ---------------------------------------------------------- results */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm font-bold text-slate-500" role="status" aria-live="polite">
          {visible.length === PRODUCTS.length
            ? `מציג את כל ${PRODUCTS.length} המוצרים`
            : `נמצאו ${visible.length} מוצרים`}
        </p>
        {filtersActive && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 transition-colors hover:text-brand-800"
          >
            <RotateCcw className="h-4 w-4" />
            ניקוי סינון
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((product) => (
            <ProductCard key={product.slug} product={product} onOpen={open} />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-[1.75rem] border border-dashed border-brand-200 bg-mist px-6 py-16 text-center">
          <PackageSearch className="h-12 w-12 text-brand-300" strokeWidth={1.5} />
          <h3 className="mt-4 text-xl font-extrabold text-brand-950">לא נמצאו מוצרים תואמים</h3>
          <p className="mt-2 max-w-md text-sm leading-7 text-slate-600">
            נסו להסיר חלק מהמסננים או לחפש במילים אחרות. לא מצאתם מה שחיפשתם? נשמח לעזור — צרו איתנו קשר.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-full border border-brand-200 bg-white px-6 py-3 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50"
          >
            ניקוי כל המסננים
          </button>
        </div>
      )}

      {openProduct && <ProductModal product={openProduct} onClose={close} />}
    </>
  );
}
