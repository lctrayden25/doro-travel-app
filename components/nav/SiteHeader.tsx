'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CURRENCIES, useCurrency } from '@/provider/CurrencyProvider';

export default function SiteHeader() {
    const { currency, setCurrency } = useCurrency();

    return (
        <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
                <Link href="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
                    <Image src="/icon.svg" alt="" width={32} height={32} className="h-8 w-8" />
                    Doro
                </Link>
                <div className="flex rounded-full bg-[#f0f0f0] p-1" role="group" aria-label="幣別">
                    {CURRENCIES.map((option) => {
                        const selected = currency === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setCurrency(option.id)}
                                className={`min-h-8 rounded-full px-3 text-[13px] font-medium ${selected ? 'bg-card text-accent shadow-sm' : 'text-muted hover:text-foreground'
                                    }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </header>
    );
}
