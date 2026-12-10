import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, Clock } from "lucide-react";

type Shop = {
  slug: string;
  name: string;
  city: string;
  country: string;
  imageUrl: string;
  rating: number;
  tags: string[];
  distance: string;
  latitude?: number;
  longitude?: number;
  openingHours?: string;
  closingDays?: string;
};

export function ShopCard({ shop }: { shop: Shop }) {
  return (
    <Link
      href={`/shops/${shop.slug}`}
      className="group overflow-hidden rounded-lg border border-cream bg-milk shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:shadow-soft flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[4/3] overflow-hidden bg-cream">
          <Image
            src={shop.imageUrl}
            unoptimized
            alt={`${shop.name} coffee shop in ${shop.city}`}
            fill
            sizes="(min-width: 1024px) 26vw, (min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-espresso group-hover:text-crema transition-colors">{shop.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {shop.city}, {shop.country}
              </p>
              {shop.openingHours && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-crema" />
                  <span>{shop.openingHours} {shop.closingDays ? `· ${shop.closingDays}` : ""}</span>
                </p>
              )}
            </div>
            {shop.rating > 0 ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-2 py-1 text-sm font-semibold text-espresso">
                <Star className="h-3.5 w-3.5 fill-crema text-crema" />
                {shop.rating}
              </span>
            ) : (
              <span className="rounded-full shrink-0 bg-cream px-2 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                New listing
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="p-4 pt-0">
        <div className="flex flex-wrap gap-2 border-t border-cream pt-3">
          {shop.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-cream px-2.5 py-1 text-xs font-medium text-roast bg-cream/30">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
