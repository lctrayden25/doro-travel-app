'use client';

import { Minus, Plus } from 'lucide-react';
import { startTransition, useMemo, useState } from 'react';
import TabTransition from '@/components/ui/TabTransition';
import { calculateRoutes } from '@/lib/calculator-engine';
import type { ExchangeRates } from '@/lib/exchange-rate';
import { useCurrency } from '@/provider/CurrencyProvider';
import { RouteItem } from '@/types/transport';
import RouteOptionCard from './RouteOptionCard';

interface Props {
    routes: RouteItem[];
    rates: ExchangeRates;
}

const SORTS = [
    { id: 'recommended', label: '推薦' },
    { id: 'cheapest', label: '價錢' },
    { id: 'fastest', label: '時間' },
] as const;

export default function TransportCalculator({ routes, rates }: Props) {
    const [adults, setAdults] = useState(2);
    const [children, setChildren] = useState(0);
    const [luggage, setLuggage] = useState(2);
    const { currency } = useCurrency();
    const [sortBy, setSortBy] = useState<(typeof SORTS)[number]['id']>('recommended');

    const results = useMemo(
        () => calculateRoutes(routes, { adults, children, luggage, sortBy }),
        [routes, adults, children, luggage, sortBy]
    );

    return (
        <div>
            <h2 className="text-[15px] font-semibold">依人數計算</h2>

            <div className="mt-3 divide-y divide-line rounded-2xl bg-card px-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                <Stepper
                    label="成人"
                    hint="12 歲以上"
                    value={adults}
                    min={1}
                    max={12}
                    onChange={setAdults}
                />
                <Stepper
                    label="兒童"
                    hint="6–11 歲，票價按半價估"
                    value={children}
                    min={0}
                    max={8}
                    onChange={setChildren}
                />
                <Stepper
                    label="大件行李"
                    hint="24 吋以上"
                    value={luggage}
                    min={0}
                    max={12}
                    onChange={setLuggage}
                />
            </div>

            <div className="mt-4">
                <Segmented
                    label="排序"
                    value={sortBy}
                    options={SORTS.map((item) => ({ id: item.id, label: item.label }))}
                    onChange={(next) => {
                        startTransition(() => setSortBy(next));
                    }}
                />
            </div>
            {currency !== 'HKD' && (
                <p className="mt-2 text-[13px] text-muted">
                    {rates.updatedAt === '預設參考匯率'
                        ? `暫時使用參考匯率，1 港幣約 ${formatRate(rates[currency])}。`
                        : `1 港幣約 ${formatRate(rates[currency])}，匯率 ${rates.updatedAt}。`}
                </p>
            )}

            <TabTransition transitionKey={sortBy}>
            <div className="mt-5 flex flex-col gap-3">
                {results.map((item) => (
                    <RouteOptionCard
                        key={item.route_id}
                        route={item}
                        currency={currency}
                        fxRate={rates[currency]}
                    />
                ))}
            </div>
            </TabTransition>
        </div>
    );
}

function formatRate(rate: number): string {
    return rate.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
}

function Stepper({
    label,
    hint,
    value,
    min,
    max,
    onChange,
}: {
    label: string;
    hint: string;
    value: number;
    min: number;
    max: number;
    onChange: (val: number) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <div>
                <div className="text-[15px]">{label}</div>
                <div className="text-[13px] text-muted">{hint}</div>
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label={`減少${label}`}
                    onClick={() => onChange(Math.max(min, value - 1))}
                    disabled={value <= min}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-base text-accent disabled:text-muted/40"
                >
                    <Minus size={14} aria-hidden />
                </button>
                <span className="w-6 text-center text-[15px] font-semibold tabular-nums">{value}</span>
                <button
                    type="button"
                    aria-label={`增加${label}`}
                    onClick={() => onChange(Math.min(max, value + 1))}
                    disabled={value >= max}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-base text-accent disabled:text-muted/40"
                >
                    <Plus size={14} aria-hidden />
                </button>
            </div>
        </div>
    );
}

function Segmented<T extends string>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: { id: T; label: string }[];
    onChange: (next: T) => void;
}) {
    return (
        <div className="flex items-center gap-3">
            <span className="text-[13px] text-muted">{label}</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
                {options.map((option) => {
                    const selected = value === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(option.id)}
                            className={`min-h-8 rounded-full px-3 text-[13px] font-medium ${selected ? 'bg-accent text-white' : 'bg-card text-foreground hover:bg-[#fff7f2]'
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
