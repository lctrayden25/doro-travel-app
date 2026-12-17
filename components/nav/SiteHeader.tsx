'use client';

import Link from 'next/link';
import { CURRENCIES, useCurrency } from './CurrencyProvider';

export default function SiteHeader() {
    const { currency, setCurrency } = useCurrency();

    return (
        <header className="flex items-center justify-between gap-4 border-b border-line py-4">
            <Link href="/" className="text-[15px] font-medium">
                Doro
            </Link>
            <div className="flex border border-line" role="group" aria-label="幣別">
                {CURRENCIES.map((option, index) => {
                    const selected = currency === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setCurrency(option.id)}
                            className={`min-h-8 px-3 text-[13px] ${index > 0 ? 'border-l border-line' : ''} ${
                                selected
                                    ? 'bg-foreground text-background'
                                    : 'hover:bg-foreground/[0.04]'
                            }`}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </header>
    );
}
