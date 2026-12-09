"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Barcode, Download, MessageSquareText, ShieldAlert, X } from "lucide-react";
import {
  CATALOG_PDF_URL,
  GENERAL_USAGE_NOTE,
  HAZARD_NOTES,
  getCategoryLabel,
  inquiryHref,
  productImage,
  type CatalogProduct,
} from "@/lib/catalog";
import { BrandTag } from "./ProductCard";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ProductModal({
  product,
  onClose,
}: {
  product: CatalogProduct;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Scroll lock + initial focus.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Escape to close + keep Tab focus inside the dialog.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const titleId = `product-title-${product.slug}`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="absolute inset-0 bg-brand-950/55 backdrop-blur-sm" aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-lift sm:rounded-[2rem] md:flex-row"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="סגירת חלון המוצר"
          className="absolute end-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex h-64 shrink-0 items-center justify-center bg-gradient-to-b from-mist to-white p-6 md:h-auto md:w-[42%] md:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={productImage(product)}
            alt={`${product.name}${product.variant ? ` ${product.variant}` : ""}`}
            decoding="async"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 md:ps-4">
          <div className="flex flex-wrap items-center gap-2 pe-12">
            <BrandTag brand={product.brand} />
            <span className="text-xs font-bold text-slate-400">
              {getCategoryLabel(product.category)}
            </span>
          </div>

          <h2 id={titleId} className="mt-3 text-2xl font-extrabold leading-snug text-brand-950 sm:text-3xl">
            {product.name}
            {product.variant && (
              <span className="block text-lg font-bold text-brand-600">{product.variant}</span>
            )}
          </h2>

          <p className="mt-4 leading-8 text-slate-600">{product.description}</p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-mist p-4">
              <dt className="text-xs font-bold text-slate-400">אריזה / נפח</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {product.sizes.length > 0 ? (
                  product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-brand-800 ring-1 ring-brand-100"
                    >
                      {size}
                    </span>
                  ))
                ) : (
                  <span className="text-sm font-semibold text-slate-500">לפי דרישה</span>
                )}
              </dd>
            </div>
            {product.barcode && (
              <div className="rounded-2xl bg-mist p-4">
                <dt className="text-xs font-bold text-slate-400">ברקוד</dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 flex items-center justify-end gap-2 text-sm font-bold text-brand-800"
                >
                  <Barcode className="h-4 w-4 text-brand-400" />
                  {product.barcode}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 rounded-2xl border border-brand-100 p-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-900">
              <ShieldAlert className="h-4.5 w-4.5 text-brand-500" />
              הנחיות שימוש ובטיחות
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              {product.hazard && <>{HAZARD_NOTES[product.hazard]} </>}
              {GENERAL_USAGE_NOTE}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href={inquiryHref(product)}
              className="group flex flex-1 items-center justify-center gap-2.5 rounded-full bg-brand-600 px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
            >
              <MessageSquareText className="h-5 w-5" />
              צור קשר לגבי מוצר זה
            </Link>
            <a
              href={CATALOG_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-4 text-sm font-bold text-brand-800 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
            >
              <Download className="h-4 w-4" />
              קטלוג PDF מלא
            </a>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400 sm:text-start">
            לקבלת הצעת מחיר סיטונאית — ללא רכישה באתר, הפנייה מגיעה ישירות לצוות המכירות.
          </p>
        </div>
      </div>
    </div>
  );
}
