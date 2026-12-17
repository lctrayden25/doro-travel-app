'use client';

import { startTransition, useMemo, useState } from 'react';
import TabTransition from '@/components/ui/TabTransition';
import { NodeMeta } from '@/lib/data-loader';
import type { ExchangeRates } from '@/lib/exchange-rate';
import { useCurrency } from '@/provider/CurrencyProvider';
import AirportRouteGroup from './AirportRouteGroup';
import { RoutePreviewItem } from './route-preview';

export type { RoutePreviewItem };

interface Props {
    items: RoutePreviewItem[];
    rates: ExchangeRates;
}

const CITY_LABELS: Record<string, string> = {
    hongkong: '香港',

    // 日本
    tokyo: '東京',
    osaka: '關西',
    kansai: '關西',
    kyoto: '京都',
    kobe: '神戶',
    sapporo: '北海道',
    fukuoka: '福岡',
    okinawa: '沖繩',
    nagoya: '名古屋',
    hiroshima: '廣島',
    sendai: '仙台',
    takamatsu: '高松',


    // 台灣
    taipei: '台北',
    taichung: '台中',
    kaohsiung: '高雄',

    // 泰國
    bangkok: '曼谷',
    phuket: '普吉',
    "chiang-mai": '清邁',

    // 越南
    "ho-chi-minh": '胡志明',
    hanoi: '河內',
    "da-nang": '峴港',
    "phu-quoc": '富國島',

    // 馬來西亞
    "kuala-lumpur": '吉隆坡',
    "penang": '檳城',
    "kota-kinabalu": '亞庇',
    "langkawi": '蘭卡威',
};

const COUNTRY_NAMES: Record<string, string> = {
    hk: '香港',
    jp: '日本',
    kr: '韓國',
    tw: '台灣',
    th: '泰國',
    vn: '越南',
    my: '馬來西亞',
};

export default function HomeRouteBrowser({ items, rates }: Props) {
    const countries = useMemo(
        () => Array.from(new Set(items.map((i) => i.country))),
        [items]
    );

    const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
    const [selectedCity, setSelectedCity] = useState<string>('ALL');
    const { currency } = useCurrency();
    const rate = rates[currency];

    const activeCountry =
        selectedCountry && countries.includes(selectedCountry) ? selectedCountry : countries[0];

    const availableCities = useMemo(() => {
        return Array.from(
            new Set(items.filter((item) => item.country === activeCountry).map((item) => item.city))
        );
    }, [items, activeCountry]);

    const activeCity =
        selectedCity !== 'ALL' && availableCities.includes(selectedCity) ? selectedCity : 'ALL';

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            if (item.country !== activeCountry) return false;
            if (activeCity !== 'ALL' && item.city !== activeCity) return false;
            return true;
        });
    }, [items, activeCountry, activeCity]);

    const countryGroups = useMemo(() => groupByCountry(filteredItems), [filteredItems]);
    const showCityFilter = availableCities.length > 1;

    return (
        <div>
            {countries.length > 1 && (
                <FilterRow
                    label="地區"
                    value={activeCountry ?? ''}
                    options={countries.map((country) => ({
                        id: country,
                        label: COUNTRY_NAMES[country],
                    }))}
                    onChange={(next) => {
                        startTransition(() => {
                            setSelectedCountry(next);
                            setSelectedCity('ALL');
                        });
                    }}
                />
            )}

            {showCityFilter && (
                <FilterRow
                    label="城市"
                    value={activeCity}
                    options={[
                        { id: 'ALL', label: '全部' },
                        ...availableCities.map((city) => ({
                            id: city,
                            label: CITY_LABELS[city] || city,
                        })),
                    ]}
                    onChange={(next) => {
                        startTransition(() => setSelectedCity(next));
                    }}
                    className={countries.length > 1 ? 'mt-3' : undefined}
                />
            )}

            <TabTransition transitionKey={`${activeCountry ?? ''}/${activeCity}`}>
                <div className={countries.length > 1 || showCityFilter ? 'mt-8' : undefined}>
                    {countryGroups.map((country) => (
                        <section key={country.country} className="mt-12 first:mt-0">
                            <h2 className="text-[1.35rem] font-semibold">{countryName(country.country)}</h2>
                            {country.cities.map((city) => (
                                <div key={city.city}>
                                    {country.cities.length > 1 && (
                                        <h3 className="mt-8 text-[13px] text-muted">
                                            {CITY_LABELS[city.city] || city.city}
                                        </h3>
                                    )}
                                    {city.origins.map((originGroup) => (
                                        <AirportRouteGroup
                                            key={originGroup.origin.code}
                                            origin={originGroup.origin}
                                            destinations={originGroup.destinations}
                                            currency={currency}
                                            rate={rate}
                                        />
                                    ))}
                                </div>
                            ))}
                        </section>
                    ))}
                </div>
            </TabTransition>
        </div>
    );
}

function countryName(country: string): string {
    return COUNTRY_NAMES[country] || country.toUpperCase();
}

// function countryLabel(country: string): string {
//     return COUNTRY_LABELS[country] || countryName(country);
// }

interface OriginGroup {
    origin: NodeMeta;
    destinations: RoutePreviewItem[];
}

interface CityGroup {
    city: string;
    origins: OriginGroup[];
}

interface CountryGroup {
    country: string;
    cities: CityGroup[];
}

function groupByCountry(items: RoutePreviewItem[]): CountryGroup[] {
    const countries: CountryGroup[] = [];
    const countryIndex = new Map<string, CountryGroup>();
    const cityIndex = new Map<string, CityGroup>();
    const originIndex = new Map<string, OriginGroup>();

    for (const item of items) {
        let country = countryIndex.get(item.country);
        if (!country) {
            country = { country: item.country, cities: [] };
            countryIndex.set(item.country, country);
            countries.push(country);
        }

        const cityKey = `${item.country}/${item.city}`;
        let city = cityIndex.get(cityKey);
        if (!city) {
            city = { city: item.city, origins: [] };
            cityIndex.set(cityKey, city);
            country.cities.push(city);
        }

        const originKey = `${cityKey}/${item.origin.code}`;
        let origin = originIndex.get(originKey);
        if (!origin) {
            origin = { origin: item.origin, destinations: [] };
            originIndex.set(originKey, origin);
            city.origins.push(origin);
        }
        origin.destinations.push(item);
    }

    return countries;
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
        <div className={className}>
            <div className="mb-2 text-[12px] font-medium text-muted">{label}</div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
                {options.map((option) => {
                    const selected = value === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(option.id)}
                            className={`min-h-9 rounded-full px-4 text-[14px] font-medium ${selected
                                ? 'bg-accent text-white'
                                : 'bg-card text-foreground shadow-[0_1px_4px_rgba(0,0,0,0.06)] hover:bg-[#fff7f2]'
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