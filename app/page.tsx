import HomeRouteBrowser, { type RoutePreviewItem } from '@/components/home/HomeRouteBrowser';
import { calculateRoutes } from '@/lib/calculator-engine';
import { getAllRoutePairs } from '@/lib/data-loader';
import { getExchangeRates } from '@/lib/exchange-rate';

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
    <main className="pb-16 pt-10">
      <h1 className="max-w-prose text-[1.75rem] font-medium leading-tight">
        時間含等車、轉乘和拖行李。
      </h1>

      {items.length === 0 ? (
        <p className="mt-10 text-[15px] text-muted">還沒有路線。</p>
      ) : (
        <div className="mt-8">
          <HomeRouteBrowser items={items} rates={rates} />
        </div>
      )}
    </main>
  );
}
