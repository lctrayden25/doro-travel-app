import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import TransportCalculator from '@/components/calculator/TransportCalculator';
import RouteSchematic from '@/components/route/RouteSchematic';
import { calculateRoutes } from '@/lib/calculator-engine';
import { getExchangeRates } from '@/lib/exchange-rate';
import { getAllRoutePairs, getRoutePairByParams } from '@/lib/data-loader';
import { formatFare } from '@/lib/format';

interface PageProps {
    params: Promise<{
        country: string;
        city: string;
        routeSlug: string;
    }>;
}

export async function generateStaticParams() {
    return getAllRoutePairs().map((pair) => ({
        country: pair.country,
        city: pair.city,
        routeSlug: pair.routeSlug,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { country, city, routeSlug } = await params;
    const pair = getRoutePairByParams(country, city, routeSlug);
    if (!pair) return {};

    const title = `${pair.origin.nameZh}到${pair.dest.nameZh}交通時間與票價試算｜電車 vs 包車分攤比較`;
    const description = `比較${pair.origin.nameZh}前往${pair.dest.nameZh}的所有交通方式。輸入同行人數與大件行李數，計算等車轉乘後的耗時，看幾個人搭機場接送比電車划算。`;

    return { title, description };
}

export default function RouteSeoPage({ params }: PageProps) {
    return (
        <main className="pb-16 pt-8">
            <Link href="/" className="text-[13px] text-muted hover:text-foreground">
                全部路線
            </Link>
            <Suspense fallback={<p className="mt-8 text-[15px] text-muted">正在讀這條路線。</p>}>
                <RouteBody params={params} />
            </Suspense>
        </main>
    );
}

async function RouteBody({ params }: PageProps) {
    const { country, city, routeSlug } = await params;
    const pair = getRoutePairByParams(country, city, routeSlug);

    if (!pair) {
        notFound();
    }

    const rates = await getExchangeRates();
    const singleAdultResults = calculateRoutes(pair.routes, {
        adults: 1,
        children: 0,
        luggage: 1,
    });
    const fastest = singleAdultResults.reduce((best, item) =>
        item.totalMins < best.totalMins ? item : best
    );
    const cheapest = singleAdultResults.reduce((best, item) =>
        item.totalFare < best.totalFare ? item : best
    );
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
            {
                '@type': 'Question',
                name: `從${pair.origin.nameZh}到${pair.dest.nameZh}最快要多久？`,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: `搭乘${fastest.mode_name}最快，加上等車與步行，門到門約 ${fastest.totalMins} 分鐘（車程 ${fastest.ride_mins} 分鐘）。`,
                },
            },
            {
                '@type': 'Question',
                name: `從${pair.origin.nameZh}到${pair.dest.nameZh}最便宜的交通方式是什麼？`,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: `單人最省的是${cheapest.mode_name}，成人單程 ${formatFare(cheapest.adult_fare, 'HKD', rates.HKD)}。`,
                },
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />

            <RouteSchematic origin={pair.origin.nameZh} dest={pair.dest.nameZh} />

            <header className="mt-6">
                <p className="text-[13px] text-muted">
                    {pair.origin.nameEn} → {pair.dest.nameEn}
                </p>
                <h1 className="mt-1 text-[1.75rem] font-medium leading-tight">
                    {pair.origin.nameZh} → {pair.dest.nameZh}
                </h1>
                <p className="mt-4 max-w-prose text-[15px] leading-7 text-muted">
                    時間含等車、轉乘和拖行李。下面先以 2 位成人、2 件行李計算。
                </p>
            </header>

            <div className="mt-8">
                <TransportCalculator routes={pair.routes} rates={rates} />
            </div>

            <section className="mt-14">
                <h2 className="text-[13px] text-muted">常見問題</h2>
                <dl className="mt-3 border-t border-line">
                    {faqSchema.mainEntity.map((item) => (
                        <div key={item.name} className="border-b border-line py-4">
                            <dt className="text-[15px]">{item.name}</dt>
                            <dd className="mt-1.5 text-[15px] leading-7 text-muted">
                                {item.acceptedAnswer.text}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>
        </>
    );
}
