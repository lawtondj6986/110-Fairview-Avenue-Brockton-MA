import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ComplianceBadges, StockBadge } from "./badges";
import { ShieldMark } from "./brand";

export function ImagePending({ label = "Photo pending" }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,#0c0d0b_0,#0c0d0b_14px,#0f110d_14px,#0f110d_28px)]">
      <ShieldMark className="h-16 w-auto opacity-30" />
      <span className="eyebrow text-xs text-muted">{label}</span>
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];
  const available = product.quantityOnHand - product.quantityReserved;
  return (
    <article className="group panel relative flex flex-col transition-colors hover:border-olive-dim">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-carbon">
        {image ? (
          <Image
            src={`/media/${image.storageKey}`}
            alt={image.alt || `${product.manufacturer} ${product.name}`}
            fill
            sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 92vw"
            className="object-contain p-3"
          />
        ) : (
          <ImagePending />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="eyebrow text-xs">{product.manufacturer}</p>
          <h3 className="display mt-1 text-xl leading-tight">
            <Link href={`/catalog/${product.slug}`} className="after:absolute after:inset-0 hover:text-white">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted">
            {[product.caliber, product.category.name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <ComplianceBadges product={product} max={3} />
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
          <span className={`display ${product.priceCents == null ? "text-base text-khaki-dim" : "text-2xl"}`}>
            {formatMoney(product.priceCents)}
          </span>
          <StockBadge available={available} />
        </div>
      </div>
    </article>
  );
}
