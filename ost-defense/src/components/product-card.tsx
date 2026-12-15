import Image from "next/image";
import Link from "next/link";
import type { ProductCardData, SoldCardData } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ComplianceBadges, StockBadge } from "./badges";
import { ItemGlyph } from "./icons";
import { SaveButton } from "./saved";

export function ImagePending({ label = "Photo on request", slug = "" }: { label?: string; slug?: string }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#1c2017_0%,#0c0d0b_70%)]">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <ItemGlyph slug={slug} className="relative h-auto w-[52%] max-w-56 text-olive-dim transition-colors duration-300 group-hover:text-olive" />
      <span className="eyebrow relative text-[0.7rem] text-muted">{label}</span>
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];
  const available = product.quantityOnHand - product.quantityReserved;
  return (
    <article className={`group panel brackets lift relative flex flex-col hover:border-olive-dim ${product.premium ? "border-olive-deep" : ""}`}>
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-carbon">
        {image ? (
          <Image
            src={`/media/${image.storageKey}`}
            alt={image.alt || `${product.manufacturer} ${product.name}`}
            fill
            sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 50vw"
            className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ImagePending slug={product.category.slug} />
        )}
        <div className="absolute top-2 left-2">
          <StockBadge available={available} compact />
        </div>
        <div className="absolute top-2 right-2">
          <SaveButton slug={product.slug} name={`${product.manufacturer} ${product.name}`} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
        <div>
          <p className="eyebrow flex flex-wrap items-center gap-2 text-[0.7rem] sm:text-xs">
            {product.manufacturer}
            {product.premium && <span className="tag tag-solid px-1.5 py-0 text-[0.65rem]">Select</span>}
          </p>
          <h3 className="display mt-1 text-lg leading-tight sm:text-xl">
            <Link href={`/catalog/${product.slug}`} className="after:absolute after:inset-0 group-hover:text-white">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            {[product.caliber, product.category.name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <ComplianceBadges product={product} max={3} />
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
          <span className={`display ${product.priceCents == null ? "text-sm text-khaki-dim sm:text-base" : "text-xl sm:text-2xl"}`}>
            {formatMoney(product.priceCents)}
          </span>
          <span className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-olive transition-transform duration-200 group-hover:translate-x-1 group-hover:text-khaki" aria-hidden>
            View →
          </span>
        </div>
      </div>
    </article>
  );
}

/** Archive card for a sold piece: no price, no hold. The whole card asks us to find another. */
export function SoldCard({ product }: { product: SoldCardData }) {
  const image = product.images[0];
  const q = new URLSearchParams({ make: product.manufacturer, model: product.model || product.name, ...(product.caliber ? { caliber: product.caliber } : {}) });
  return (
    <article className="group panel lift relative flex w-full flex-col hover:border-olive-dim">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-carbon">
        {image ? (
          <Image src={`/media/${image.storageKey}`} alt={image.alt || `${product.manufacturer} ${product.name}`} fill sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 50vw" className="object-contain p-3 opacity-80 grayscale-[35%] transition duration-500 group-hover:opacity-100 group-hover:grayscale-0" />
        ) : (
          <ImagePending slug={product.category.slug} label="Sold" />
        )}
        <span className="tag tag-stop absolute top-2 left-2 bg-ink/80">Sold</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="eyebrow flex flex-wrap items-center gap-2 text-[0.7rem] sm:text-xs">
          {product.manufacturer}
          {product.premium && <span className="tag tag-solid px-1.5 py-0 text-[0.65rem]">Select</span>}
        </p>
        <h3 className="display text-lg leading-tight sm:text-xl">{product.name}</h3>
        <p className="text-xs text-muted sm:text-sm">{[product.caliber, product.category.name].filter(Boolean).join(" · ")}</p>
        <Link href={`/services/special-order?${q}`} className="mt-auto border-t border-line pt-3 font-display text-sm font-semibold tracking-[0.14em] text-olive uppercase after:absolute after:inset-0 group-hover:text-khaki">
          Find me one like it <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}
