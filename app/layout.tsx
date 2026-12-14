import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: {
        default: 'Doro｜成田機場怎麼進城',
        template: '%s',
    },
    description:
        '比較成田機場到東京各站的電車、巴士與專車。時間含等車與行李，價錢依人數計算。',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="zh-Hant" className="h-full antialiased">
            <body className="min-h-full bg-background text-foreground">
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-5 sm:px-6">
                    <header className="border-b border-line py-4">
                        <Link href="/" className="text-[15px] font-medium">
                            Doro
                        </Link>
                    </header>
                    <div className="flex-1">{children}</div>
                    <footer className="border-t border-line py-5 text-[13px] leading-6 text-muted">
                        票價與車程為參考值，已含等車和站內步行。訂票前請再對一次官方時間。
                    </footer>
                </div>
            </body>
        </html>
    );
}
