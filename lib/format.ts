export type DisplayCurrency = 'JPY' | 'HKD' | 'TWD';

const CURRENCY_PREFIX: Record<DisplayCurrency, string> = {
    JPY: '¥',
    HKD: 'HK$',
    TWD: 'NT$',
};

function groupDigits(value: number): string {
    return Math.round(value)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatYen(jpy: number): string {
    return `¥${groupDigits(jpy)}`;
}

export function formatDuration(mins: number): string {
    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;
    if (hours <= 0) return `${minutes} 分`;
    if (minutes === 0) return `${hours} 小時`;
    return `${hours} 小時 ${minutes} 分`;
}

export function formatFare(
    jpy: number,
    currency: DisplayCurrency,
    fxRate: number
): string {
    if (currency === 'JPY') return formatYen(jpy);
    return `${CURRENCY_PREFIX[currency]}${groupDigits(jpy * fxRate)}`;
}
