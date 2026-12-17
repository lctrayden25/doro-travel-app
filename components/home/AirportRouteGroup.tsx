import Image from 'next/image';
import Link from 'next/link';
import type { RoutePreviewItem } from '@/components/home/route-preview';
import type { NodeMeta } from '@/lib/data-loader';
import { formatDuration, formatFare, type DisplayCurrency } from '@/lib/format';
import { CONTENT_IMAGE_SIZES, placeImage } from '@/lib/place-image';

interface Props {
    origin: NodeMeta;
    destinations: RoutePreviewItem[];
    currency: DisplayCurrency;
    rate: number;
}

export default function AirportRouteGroup({ origin, destinations, currency, rate }: Props) {
    return (
        <section className="mt-5 overflow-hidden rounded-2xl bg-card shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div className="relative h-40">
                <Image
                    src={placeImage(origin.code)}
                    alt=""
                    fill
                    sizes={CONTENT_IMAGE_SIZES}
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute bottom-0 px-4 pb-3 text-white">
                    <h3 className="text-[18px] font-semibold leading-tight">{origin.nameZh}</h3>
                    <p className="text-[12px] text-white/80">
                        {origin.code} · {origin.nameEn}
                    </p>
                </div>
            </div>
            <ul>
                {destinations.map((destItem) => (
                    <li key={destItem.routeSlug} className="border-t border-line">
                        <Link
                            href={`/${destItem.country}/${destItem.city}/${destItem.routeSlug}`}
                            className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#fff7f2]"
                        >
                            <span className="min-w-0">
                                <span className="block truncate text-[15px] font-medium">
                                    {destItem.dest.nameZh}
                                </span>
                                <span className="mt-1 flex items-center gap-3 text-[12px] text-muted">
                                    <span className="inline-flex items-center gap-1">
                                        <ClockMark />
                                        {formatDuration(destItem.fastestMins)}
                                    </span>
                                    <span>{destItem.modesCount} 種方式</span>
                                </span>
                            </span>
                            <span className="shrink-0 text-right">
                                <span className="block text-[11px] text-muted">最低</span>
                                <span className="text-[16px] font-semibold tabular-nums text-accent">
                                    {formatFare(destItem.cheapestFare, currency, rate)}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function ClockMark() {
    return (
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden>
            <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 8v4.5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}
