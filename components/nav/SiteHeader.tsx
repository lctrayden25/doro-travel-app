'use client';

import { ChevronDown, Plane } from 'lucide-react';
import Link from 'next/link';
import type { DisplayCurrency } from '@/lib/format';
import { CURRENCIES, useCurrency } from '@/provider/CurrencyProvider';

export default function SiteHeader() {
    const { currency, setCurrency } = useCurrency();

    return (
        <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
                <Link href="/" className="flex shrink-0 items-center gap-2 text-[17px] font-semibold tracking-tight">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                        <Plane size={16} aria-hidden />
                    </span>
                    Doro
                </Link>
                <div className="flex min-w-0 items-center gap-2 text-[13px]">
                    <label htmlFor="currency" className="shrink-0 font-medium text-muted">
                        幣別
                    </label>
                    <span className="relative min-w-0">
                        <select
                            id="currency"
                            value={currency}
                            onChange={(event) => setCurrency(event.target.value as DisplayCurrency)}
                            className="h-8 max-w-full appearance-none rounded-full bg-[#f0f0f0] pr-8 pl-3 font-medium text-foreground"
                        >
                            {CURRENCIES.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name} {option.id}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            size={14}
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted"
                        />
                    </span>
                </div>
            </div>
        </header>
    );
}
