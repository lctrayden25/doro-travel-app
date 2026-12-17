import { Metadata } from 'next';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import TransportCalculator from '@/components/calculator/TransportCalculator';
import RouteSchematic from '@/components/route/RouteSchematic';
import { calculateRoutes } from '@/lib/calculator-engine';
import { getExchangeRates } from '@/lib/exchange-rate';
import { getAllRoutePairs, getRoutePairByParams } from '@/lib/data-loader';
import { formatFare } from '@/lib/format';
import { CONTENT_IMAGE_SIZES, placeImage } from '@/lib/place-image';
import PageTransition from '@/components/ui/PageTransition';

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

    const title = `${pair.origin.nameZh}到${pair.dest.nameZh}交通時間與票價`;
    const description = `比較${pair.origin.nameZh}前往${pair.dest.nameZh}的交通方式。時間含等車、轉乘和拖行李，可依人數與行李試算。`;

    return { title, description };
}

export default function RouteSeoPage({ params }: PageProps) {
    return (
        <PageTransition>
        <main className="pb-16 pt-8">
            <Link href="/" className="inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-accent">
                <ArrowLeft size={14} aria-hidden />
                全部路線
            </Link>
            <Suspense fallback={<p className="mt-8 text-[15px] text-muted">正在讀這條路線。</p>}>
                <RouteBody params={params} />
            </Suspense>
        </main>
        </PageTransition>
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

            <section className="relative mt-6 h-56 overflow-hidden rounded-3xl sm:h-72">
                <Image
                    src={placeImage(pair.origin.code)}
                    alt=""
                    fill
                    preload
                    sizes={CONTENT_IMAGE_SIZES}
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
                <header className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                    <p className="text-[13px] text-white/80">
                        {pair.origin.nameEn} → {pair.dest.nameEn}
                    </p>
                    <h1 className="mt-1 text-balance text-[1.65rem] font-semibold leading-snug sm:text-[2rem]">
                        {pair.origin.nameZh} → {pair.dest.nameZh}
                    </h1>
                </header>
            </section>

            <RouteSchematic origin={pair.origin.nameZh} dest={pair.dest.nameZh} />

            <p className="mt-4 max-w-prose text-[15px] leading-7 text-muted">
                時間含等車、轉乘和拖行李。下面先以 2 位成人、2 件行李計算。
            </p>

            <div className="mt-8">
                <TransportCalculator routes={pair.routes} rates={rates} />
            </div>

            <section className="mt-12">
                <h2 className="text-[18px] font-semibold">常見問題</h2>
                <dl className="mt-3 overflow-hidden rounded-2xl bg-card shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                    {faqSchema.mainEntity.map((item) => (
                        <div key={item.name} className="border-b border-line px-4 py-4 last:border-b-0">
                            <dt className="text-[15px] font-medium">{item.name}</dt>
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
