'use client';

import ModeIcon from '@/components/calculator/ModeIcon';
import { fareProvenanceLabel } from '@/lib/fare-provenance';
import { formatDuration, formatFare, type DisplayCurrency } from '@/lib/format';
import { BadgeType, EvaluatedRoute } from '@/types/transport';

interface Props {
    route: EvaluatedRoute;
    currency: DisplayCurrency;
    fxRate: number;
}

const MARKS: { id: BadgeType; text: string; tone: 'accent' | 'muted' }[] = [
    { id: 'CHARTER_BEATS_TRAIN', text: '這人數包車比較划算', tone: 'accent' },
    { id: 'FASTEST', text: '最快', tone: 'muted' },
    { id: 'CHEAPEST', text: '最省', tone: 'muted' },
];

export default function RouteOptionCard({ route, currency, fxRate }: Props) {
    const marks = MARKS.filter((mark) => route.badges.includes(mark.id));
    const charterWins = route.badges.includes('CHARTER_BEATS_TRAIN');

    return (
        <article className="rounded-2xl bg-card p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div className="flex items-start gap-3">
                <ModeIcon isCharter={route.is_charter} modeName={route.mode_name} />
                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="min-w-0">
                        {marks.length > 0 && (
                            <p className="mb-1.5 flex flex-wrap gap-1.5">
                                {marks.map((mark) => (
                                    <span
                                        key={mark.id}
                                        className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${
                                            mark.tone === 'accent'
                                                ? 'bg-[#fff1e8] text-accent'
                                                : 'bg-[#f5f5f5] text-muted'
                                        }`}
                                    >
                                        {mark.text}
                                    </span>
                                ))}
                            </p>
                        )}
                        <h3 className="text-[16px] font-semibold leading-snug break-words">
                            {route.mode_name}
                            {route.is_charter && route.vehiclesNeeded > 1 && (
                                <span className="font-normal text-muted"> · {route.vehiclesNeeded} 台</span>
                            )}
                        </h3>
                    </div>
                    <div className="shrink-0 sm:text-right">
                        <div className="inline-flex items-center gap-1 text-[13px] tabular-nums text-muted">
                            <ClockMark />
                            {formatDuration(route.totalMins)}
                        </div>
                        <div className="text-[22px] font-semibold tabular-nums leading-tight text-accent">
                            {formatFare(route.totalFare, currency, fxRate)}
                        </div>
                        <div className="text-[12px] tabular-nums text-muted">
                            每人 {formatFare(route.perPersonFare, currency, fxRate)}
                        </div>
                    </div>
                </div>
            </div>

            <p className="mt-3 text-[13px] leading-5 text-muted">
                {route.transfers === 0 ? '直達' : `轉 ${route.transfers} 次`}
                {' · '}
                行李 {route.luggage_score}／5
                {' · '}
                車程 {route.ride_mins} 分，等車與步行 {route.buffer_mins} 分
                {route.luggagePenaltyMins > 0 && `，拖行李多 ${route.luggagePenaltyMins} 分`}
            </p>
            <p className="mt-1 text-[13px] leading-5 text-muted">
                {fareProvenanceLabel(route.fare_source, route.fare_checked_on)}
            </p>
            {route.notes && !route.notes.includes('分攤') && (
                <p className="mt-1 text-[13px] leading-5 text-muted">{route.notes}</p>
            )}
            {charterWins && route.savingsVsTrain > 0 && (
                <p className="mt-1 text-[13px] font-medium text-accent">
                    比機場特急少 {formatFare(route.savingsVsTrain, currency, fxRate)}
                </p>
            )}
            {route.luggageWarning && (
                <p className="mt-1 text-[13px] leading-5">{route.luggageWarning}</p>
            )}
            <a
                href={
                    route.affiliate_url ||
                    `https://www.klook.com/zh-HK/search/result/?query=${encodeURIComponent(route.mode_name)}`
                }
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="mt-4 inline-flex min-h-9 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-white hover:bg-[#e55200]"
            >
                {route.is_charter ? '查詢專車' : '查詢車票'}
            </a>
        </article>
    );
}

function ClockMark() {
    return (
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden>
            <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 8v4.5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}
