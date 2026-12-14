'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { NodeMeta } from '@/lib/data-loader';
import { formatDuration, formatYen } from '@/lib/format';

export interface RoutePreviewItem {
    country: string;
    city: string;
    routeSlug: string;
    origin: NodeMeta;
    dest: NodeMeta;
    modesCount: number;
    fastestMins: number;
    cheapestFare: number;
}

interface Props {
    items: RoutePreviewItem[];
}

const CITY_LABELS: Record<string, string> = {
    tokyo: '東京首都圈',
    osaka: '大阪・關西',
    kyoto: '京都',
    kobe: '神戶',
    sapporo: '北海道・札幌',
    fukuoka: '九州・福岡',
    okinawa: '沖繩',
    seoul: '韓國・首爾',
    taipei: '台灣・台北',
};

const COUNTRY_LABELS: Record<string, string> = {
    jp: '日本',
    kr: '韓國',
    tw: '台灣',
};

export default function HomeRouteBrowser({ items }: Props) {
    const countries = useMemo(
        () => Array.from(new Set(items.map((i) => i.country))),
        [items]
    );

    const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
    const [selectedCity, setSelectedCity] = useState<string>('ALL');

    // 依國家與城市篩選
    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            if (selectedCountry !== 'ALL' && item.country !== selectedCountry) return false;
            if (selectedCity !== 'ALL' && item.city !== selectedCity) return false;
            return true;
        });
    }, [items, selectedCountry, selectedCity]);

    // 取得目前國家下有哪些城市標籤
    const availableCities = useMemo(() => {
        const pool =
            selectedCountry === 'ALL'
                ? items
                : items.filter((i) => i.country === selectedCountry);
        return Array.from(new Set(pool.map((i) => i.city)));
    }, [items, selectedCountry]);

    // 按「起點（機場／樞紐）」分組
    const groupedByOrigin = useMemo(() => {
        const groups = new Map<
            string,
            { origin: NodeMeta; destinations: RoutePreviewItem[] }
        >();

        for (const item of filteredItems) {
            if (!groups.has(item.origin.code)) {
                groups.set(item.origin.code, {
                    origin: item.origin,
                    destinations: [],
                });
            }
            groups.get(item.origin.code)!.destinations.push(item);
        }

        return Array.from(groups.values());
    }, [filteredItems]);

    return (
        <div>
            {countries.length > 1 && (
                <FilterRow
                    label="地區"
                    value={selectedCountry}
                    options={[
                        { id: 'ALL', label: '全部' },
                        ...countries.map((country) => ({
                            id: country,
                            label: COUNTRY_LABELS[country] || country.toUpperCase(),
                        })),
                    ]}
                    onChange={(next) => {
                        setSelectedCountry(next);
                        setSelectedCity('ALL');
                    }}
                />
            )}

            {availableCities.length > 1 && (
                <FilterRow
                    label="城市"
                    value={selectedCity}
                    options={[
                        { id: 'ALL', label: '全部' },
                        ...availableCities.map((city) => ({
                            id: city,
                            label: CITY_LABELS[city] || city,
                        })),
                    ]}
                    onChange={setSelectedCity}
                    className={countries.length > 1 ? 'mt-3' : undefined}
                />
            )}

            <div className={countries.length > 1 || availableCities.length > 1 ? 'mt-8' : undefined}>
                {groupedByOrigin.map(({ origin, destinations }) => (
                    <section key={origin.code} className="mt-10 first:mt-0">
                        <h2 className="text-[15px] font-medium">
                            {origin.nameZh}
                            <span className="ml-2 font-normal text-muted">{origin.nameEn}</span>
                        </h2>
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
                                            <span className="block">
                                                {formatDuration(destItem.fastestMins)}
                                            </span>
                                            <span className="block text-muted">
                                                {formatYen(destItem.cheapestFare)}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}

function FilterRow({
    label,
    value,
    options,
    onChange,
    className,
}: {
    label: string;
    value: string;
    options: { id: string; label: string }[];
    onChange: (next: string) => void;
    className?: string;
}) {
    return (
        <div className={`flex flex-wrap items-center gap-3 ${className ?? ''}`}>
            <span className="text-[13px] text-muted">{label}</span>
            <div className="flex flex-wrap border border-line" role="group" aria-label={label}>
                {options.map((option, index) => {
                    const selected = value === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(option.id)}
                            className={`min-h-8 px-3 text-[13px] ${index > 0 ? 'border-l border-line' : ''} ${selected ? 'bg-foreground text-background' : 'hover:bg-foreground/[0.04]'
                                }`}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}