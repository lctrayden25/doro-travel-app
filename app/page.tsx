import Image from 'next/image';
import HomeRouteBrowser, { type RoutePreviewItem } from '@/components/home/HomeRouteBrowser';
import PageTransition from '@/components/ui/PageTransition';
import { calculateRoutes } from '@/lib/calculator-engine';
import { getAllRoutePairs } from '@/lib/data-loader';
import { getExchangeRates } from '@/lib/exchange-rate';
import { CONTENT_IMAGE_SIZES, HERO_IMAGE } from '@/lib/place-image';

const BASELINE = { adults: 1, children: 0, luggage: 1 };

export default async function HomePage() {
  const rates = await getExchangeRates();
  const items: RoutePreviewItem[] = [];

  for (const pair of getAllRoutePairs()) {
    const results = calculateRoutes(pair.routes, BASELINE);
    if (results.length === 0) continue;

    const fastest = results.reduce((best, item) =>
      item.totalMins < best.totalMins ? item : best
    );
    const cheapest = results.reduce((best, item) =>
      item.totalFare < best.totalFare ? item : best
    );

    items.push({
      country: pair.country,
      city: pair.city,
      routeSlug: pair.routeSlug,
      origin: pair.origin,
      dest: pair.dest,
      modesCount: pair.routes.length,
      fastestMins: fastest.totalMins,
      cheapestFare: cheapest.totalFare,
    });
  }

  return (
    <PageTransition>
    <main className="pb-16 pt-6">
      <section className="relative h-56 overflow-hidden rounded-3xl sm:h-72">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          preload
          sizes={CONTENT_IMAGE_SIZES}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
          <p className="text-[13px] font-medium text-white/80">機場到市區</p>
          <h1 className="mt-1 max-w-xl text-balance text-[1.65rem] font-semibold leading-snug sm:text-[2rem]">
            時間含等車、轉乘和拖行李。
          </h1>
        </div>
      </section>

      {items.length === 0 ? (
        <p className="mt-10 text-[15px] text-muted">還沒有路線。</p>
      ) : (
        <div className="mt-6">
          <HomeRouteBrowser items={items} rates={rates} />
        </div>
      )}
    </main>
    </PageTransition>
  );
}
