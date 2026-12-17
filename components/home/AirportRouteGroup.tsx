import Link from 'next/link';
import { NodeMeta } from '@/lib/data-loader';
import { formatDuration, formatFare, type DisplayCurrency } from '@/lib/format';
import { RoutePreviewItem } from './route-preview';

interface Props {
    origin: NodeMeta;
    destinations: RoutePreviewItem[];
    currency: DisplayCurrency;
    rate: number;
}

export default function AirportRouteGroup({ origin, destinations, currency, rate }: Props) {
    return (
        <section className="mt-8">
            <h3 className="text-[15px] font-medium">
                {origin.nameZh}
                <span className="ml-2 font-normal text-muted">
                    {origin.code} · {origin.nameEn}
                </span>
            </h3>
            <div className="mt-4 flex items-baseline text-[13px] text-muted">
                <span>目的地</span>
                <span className="ml-auto">單人 · 一件行李</span>
            </div>
            <ul className="mt-2 border-t border-line">
                {destinations.map((destItem) => (
                    <li
                        key={`${destItem.country}/${destItem.city}/${destItem.routeSlug}`}
                        className="border-b border-line"
                    >
                        <Link
                            href={`/${destItem.country}/${destItem.city}/${destItem.routeSlug}`}
                            className="-mx-3 grid grid-cols-[1fr_auto] items-baseline gap-x-6 px-3 py-4 hover:bg-foreground/[0.03]"
                        >
                            <span>
                                <span className="block text-[17px]">{destItem.dest.nameZh}</span>
                                <span className="mt-0.5 block text-[13px] text-muted">
                                    {destItem.dest.nameEn} · {destItem.modesCount} 種方式
                                </span>
                            </span>
                            <span className="text-right text-[13px] leading-5 tabular-nums">
                                <span className="block">{formatDuration(destItem.fastestMins)}</span>
                                <span className="block text-muted">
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
