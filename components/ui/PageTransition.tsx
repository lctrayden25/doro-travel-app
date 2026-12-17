'use client';

import { usePathname } from 'next/navigation';
import { ViewTransition } from 'react';

export default function PageTransition({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <ViewTransition
            key={pathname}
            name="page"
            enter="page-fade"
            exit="page-fade"
            share="page-fade"
            update="none"
            default="none"
        >
            {children}
        </ViewTransition>
    );
}
