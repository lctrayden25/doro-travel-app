export type SupportedCurrency = 'JPY' | 'HKD' | 'TWD' | 'THB' | 'KRW' | 'VND' | 'MYR';

const CURRENCY_PREFIX: Record<SupportedCurrency, string> = {
    HKD: 'HKD',
    JPY: '¥',
    TWD: 'NT$',
    THB: '฿',
    KRW: '₩',
    VND: '₫',
    MYR: 'RM',
};

function groupDigits(value: number): string {
    return Math.round(value)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatDuration(mins: number): string {
    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;
    if (hours <= 0) return `${minutes} 分`;
    if (minutes === 0) return `${hours} 小時`;
    return `${hours} 小時 ${minutes} 分`;
}

export function formatFare(
    amount: number,
    currency: SupportedCurrency,
    fxRate: number
): string {
    return `${CURRENCY_PREFIX[currency]}${groupDigits(amount * fxRate)}`;
}
