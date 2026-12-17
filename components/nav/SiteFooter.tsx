import { cacheLife } from 'next/cache';

async function getCurrentYear() {
    'use cache';
    cacheLife('max');
    return new Date().getFullYear();
}

export default async function SiteFooter() {
    const year = await getCurrentYear();

    return (
        <footer className="mt-8 border-t border-line bg-white">
            <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-6">
                {/* <p className="text-[13px] font-medium">Doro</p> */}
                <p className="mt-1 text-[13px] leading-6 text-muted">
                    票價與車程為參考值，已含等車和站內步行。訂票前請再對一次官方時間。
                </p>
                <p className="mt-3 text-[12px] text-muted">Copyright © {year} Doro</p>
            </div>
        </footer>
    );
}
