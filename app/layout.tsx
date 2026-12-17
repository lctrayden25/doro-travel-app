import type { Metadata } from 'next';
import { CurrencyProvider } from '@/provider/CurrencyProvider';
import SiteFooter from '@/components/nav/SiteFooter';
import SiteHeader from '@/components/nav/SiteHeader';
import './globals.css';

export const metadata: Metadata = {
    title: {
        default: 'Doro｜機場到市區要多久、多少錢',
        template: '%s｜Doro',
    },
    description:
        '比較各地機場前往市區的交通方式。時間含等車、轉乘和拖行李，票價可依人數換算，並看專車分攤會不會更划算。',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="zh-Hant" className="h-full antialiased">
            <body className="min-h-full bg-background text-foreground">
                <CurrencyProvider>
                    <div className="flex min-h-full flex-col">
                        <SiteHeader />
                        <div className="mx-auto w-full max-w-5xl flex-1 px-5 sm:px-6">{children}</div>
                        <SiteFooter />
                    </div>
                </CurrencyProvider>
            </body>
        </html>
    );
}
