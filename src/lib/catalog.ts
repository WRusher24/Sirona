import rawProducts from "@/data/catalog-products.json";

export type BrandId = "glanz" | "heidy" | "vix";
export type CategoryId = "laundry" | "home" | "sanitary" | "hand-care" | "industrial";
export type HazardId = "bleach" | "acid" | "alcohol" | "industrial";

export interface CatalogProduct {
  slug: string;
  /** Page number in the source PDF the photo and text were taken from. */
  sourcePage: number;
  brand: BrandId;
  category: CategoryId;
  name: string;
  /** Scent / colour / use variant, shown next to the name. */
  variant?: string;
  sizes: string[];
  barcode?: string;
  summary: string;
  description: string;
  hazard?: HazardId;
}

export interface BrandInfo {
  id: BrandId;
  label: string;
  tagClass: string;
  /** One-line positioning shown on the brand hub and brand page hero. */
  tagline: string;
  /** Short paragraph under the brand page title. */
  description: string;
}

export const BRANDS: BrandInfo[] = [
  {
    id: "glanz",
    label: "Glanz",
    tagClass: "bg-brand-50 text-brand-700 ring-brand-200",
    tagline: "סטנדרט גרמני — ניקיון לבית ולמשפחה",
    description:
      "מוצרי הניקיון של Glanz מבוססים על ידע רב וחדשנות ויוצרו לפי סטנדרט גרמני: נוזלי כלים, שטיפת רצפות, אקונומיקה, סבונים, מבשמים ועוד.",
  },
  {
    id: "heidy",
    label: "Heidy",
    tagClass: "bg-slate-100 text-slate-700 ring-slate-200",
    tagline: "אריזות גדולות לבית, למטבח ולמוסדות",
    description:
      "מותג Heidy מציע מוצרי ניקיון באריזות משפחתיות ומוסדיות: נוזלי כלים ומשחות כלים, שטיפת רצפות, מנקי אסלות וחלונות, אל סבון, חומצת מלח ומסירי שומנים.",
  },
  {
    id: "vix",
    label: "VIX",
    tagClass: "bg-sky-50 text-sky-800 ring-sky-200",
    tagline: "מוצרים מקצועיים לתעשייה ולרכב",
    description:
      "סדרת VIX מיועדת לשימוש מקצועי בתעשייה, במוסכים ובשטיפת רכב: מסירי שומנים, שמפו ומבריק לרכב, חומצת מלח ועוד, באריזות גדולות.",
  },
];

export function brandHref(id: BrandId): string {
  return `/catalog/${id}`;
}

export function getBrandById(id: string): BrandInfo | undefined {
  return BRANDS.find((b) => b.id === id);
}

export function productsByBrand(id: BrandId): CatalogProduct[] {
  return PRODUCTS.filter((p) => p.brand === id);
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "home", label: "ניקיון הבית והמטבח" },
  { id: "sanitary", label: "שירותים, אמבטיה וחיטוי" },
  { id: "hand-care", label: "סבון וחיטוי ידיים" },
  { id: "laundry", label: "כביסה וטיפוח בד" },
  { id: "industrial", label: "תעשייה, מוסדות ורכב" },
];

export const HAZARD_NOTES: Record<HazardId, string> = {
  bleach:
    "מוצר על בסיס אקונומיקה. אין לערבב עם חומצות או עם חומרי ניקוי אחרים, יש להשתמש בכפפות ובאוורור מספק ולהרחיק מהישג ידם של ילדים.",
  acid:
    "מוצר חומצי קורוזיבי. יש להשתמש בכפפות ובמשקפי מגן ובאוורור מספק, לא לערבב עם אקונומיקה או עם חומרים אחרים ולהרחיק מהישג ידם של ילדים.",
  alcohol:
    "מוצר על בסיס אלכוהול — דליק. יש להרחיק ממקורות אש וחום ומהישג ידם של ילדים.",
  industrial:
    "מוצר לשימוש מקצועי. מומלץ להשתמש בכפפות ובציוד מגן מתאים ולהקפיד על אוורור במקום העבודה.",
};

export const GENERAL_USAGE_NOTE =
  "הוראות השימוש והאזהרות המלאות מופיעות על גבי תווית המוצר.";

/** Public path of the full source catalog (PDF) offered for download. */
export const CATALOG_PDF_URL = "/catalog/sirona-glanz-product-catalog.pdf";

export const PRODUCTS: CatalogProduct[] = rawProducts as CatalogProduct[];

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));

export function getProductBySlug(slug: string | null | undefined): CatalogProduct | undefined {
  return slug ? BY_SLUG.get(slug) : undefined;
}

export function getBrand(id: BrandId) {
  return BRANDS.find((b) => b.id === id)!;
}

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "";
}

export function productImage(p: CatalogProduct): string {
  return `/catalog/${p.slug}.webp`;
}

/** Full display title, e.g. "נוזל לשטיפת רצפות גלאנז — לבנדר". */
export function productTitle(p: CatalogProduct): string {
  return p.variant ? `${p.name} — ${p.variant}` : p.name;
}

/** Link to the contact page with the product pre-filled in the inquiry. */
export function inquiryHref(p: CatalogProduct): string {
  return `/contact?product=${encodeURIComponent(p.slug)}`;
}

export function inquirySubject(p: CatalogProduct): string {
  return `פנייה לגבי מוצר: ${productTitle(p)}`;
}

export function inquiryMessage(p: CatalogProduct): string {
  const lines = [
    "שלום,",
    `אשמח לקבל מחיר סיטונאי ופרטים נוספים על המוצר: ${productTitle(p)}.`,
    `מותג: ${getBrand(p.brand).label}`,
  ];
  if (p.sizes.length) lines.push(`נפח / אריזה: ${p.sizes.join(", ")}`);
  if (p.barcode) lines.push(`ברקוד: ${p.barcode}`);
  lines.push("", "כמות מבוקשת / פרטים נוספים: ");
  return lines.join("\n");
}
