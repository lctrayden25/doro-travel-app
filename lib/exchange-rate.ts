import { cacheLife } from 'next/cache';

export type SupportedCurrency = 'JPY' | 'HKD' | 'TWD';

export interface ExchangeRates {
    JPY: number;
    HKD: number;
    TWD: number;
    updatedAt: string;
}

// 安全預設值（當外部 API 異常時自動降級使用，防止 Build 失敗）
const FALLBACK_RATES: ExchangeRates = {
    JPY: 1,
    HKD: 0.052,
    TWD: 0.215,
    updatedAt: '預設參考匯率',
};

/**
 * 在 Server Component 抓取最新 JPY 兌 HKD、TWD 匯率，結果快取一天。
 */
export async function getJpyExchangeRates(): Promise<ExchangeRates> {
    'use cache';
    cacheLife('days');

    try {
        const res = await fetch('https://open.er-api.com/v6/latest/JPY');

        if (!res.ok) {
            throw new Error(`匯率 API 請求失敗: ${res.status}`);
        }

        const data = await res.json();

        if (data?.result !== 'success' || !data?.rates?.HKD || !data?.rates?.TWD) {
            throw new Error('匯率 API 回傳格式異常');
        }

        // 格式化更新日期（例如 2026-12-15）
        const dateStr = data.time_last_update_utc
            ? new Date(data.time_last_update_utc).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];

        return {
            JPY: 1,
            HKD: Number(data.rates.HKD),
            TWD: Number(data.rates.TWD),
            updatedAt: dateStr,
        };
    } catch (error) {
        console.warn('⚠️ 無法取得即時匯率，已切換至安全預設匯率：', error);
        return FALLBACK_RATES;
    }
}