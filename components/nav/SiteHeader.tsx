'use client';

import { Plane } from 'lucide-react';
import Link from 'next/link';
import Dropdown from '@/components/ui/Dropdown';
import { CURRENCIES, useCurrency } from '@/provider/CurrencyProvider';

const CURRENCY_OPTIONS = CURRENCIES.map((option) => ({
    id: option.id,
    label: option.name,
    detail: option.id,
}));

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
                <Dropdown
                    label="$"
                    value={currency}
                    options={CURRENCY_OPTIONS}
                    onChange={setCurrency}
                    align="right"
                />
            </div>
        </header>
    );
}
