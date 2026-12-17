const AIRPORT_IMAGES: Record<string, string> = {
    NRT: '/images/airport-nrt.jpg',
    HND: '/images/airport-hnd.jpg',
    KIX: '/images/airport-kix.jpg',
    CTS: '/images/airport-cts.jpg',
    FUK: '/images/airport-fuk.jpg',
    OKA: '/images/airport-oka.jpg',
    TPE: '/images/airport-tpe.jpg',
    RMQ: '/images/airport-rmq.jpg',
    KHH: '/images/airport-khh.jpg',
    ICN: '/images/airport-icn.jpg',
    BKK: '/images/airport-bkk.jpg',
    DMK: '/images/airport-dmk.jpg',
    HKT: '/images/airport-hkt.jpg',
    CNX: '/images/airport-cnx.jpg',
};

export const HERO_IMAGE = '/images/hero-airport.jpg';

/** Width of images inside the max-w-5xl column (px-5, sm:px-6). */
export const CONTENT_IMAGE_SIZES =
    '(min-width: 64rem) 976px, (min-width: 40rem) calc(100vw - 3rem), calc(100vw - 2.5rem)';

export function placeImage(code: string): string {
    return AIRPORT_IMAGES[code] ?? HERO_IMAGE;
}
