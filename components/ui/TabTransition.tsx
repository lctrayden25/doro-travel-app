import { ViewTransition } from 'react';

export default function TabTransition({
    transitionKey,
    children,
}: {
    transitionKey: string;
    children: React.ReactNode;
}) {
    return (
        <ViewTransition
            key={transitionKey}
            name="tab-panel"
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
