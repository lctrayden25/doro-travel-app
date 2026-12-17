'use client';

import { useState } from 'react';

export default function TabTransition({
    transitionKey,
    children,
}: {
    transitionKey: string;
    children: React.ReactNode;
}) {
    const [initialKey] = useState(transitionKey);
    const [changed, setChanged] = useState(false);

    if (!changed && transitionKey !== initialKey) {
        setChanged(true);
    }

    return (
        <div key={transitionKey} className={changed ? 'tab-fade' : undefined}>
            {children}
        </div>
    );
}
