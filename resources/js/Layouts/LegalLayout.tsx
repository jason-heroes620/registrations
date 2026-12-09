import { Link } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';

type Props = {
    title: string;
    lastUpdated: string;
    children: React.ReactNode;
};

export default function LegalLayout({
    title,
    lastUpdated,
    children,
}: Props) {
    return (
        <div className="mx-auto max-w-5xl px-6 py-10">
            <div className="w-full overflow-hidden bg-gradient-to-r from-red-500 to-red-900">
                <img
                    src="/images/BonBon-Logo.png"
                    className="mx-auto max-h-28 max-w-6xl object-cover py-4"
                />
            </div>
            <div className="py-10">
                <h1 className="text-4xl font-bold">{title}</h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Last Updated: {lastUpdated}
                </p>
            </div>

            <div className="prose prose-neutral dark:prose-invert max-w-none">
                {children}
            </div>
        </div>
    );
}