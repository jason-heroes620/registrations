import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

type ButtonLinkVariant = 'primary' | 'secondary' | 'inverse';

interface ButtonLinkProps {
    href: string;
    variant?: ButtonLinkVariant;
    children: ReactNode;
    className?: string;
}

const VARIANT_CLASSES: Record<ButtonLinkVariant, string> = {
    primary:
        'bg-brand text-white shadow-sm hover:bg-brand-600 focus-visible:ring-brand',
    secondary:
        'border border-gray-300 bg-white text-gray-800 hover:border-gray-400 hover:bg-gray-50 focus-visible:ring-gray-400',
    inverse:
        'bg-white text-brand shadow-sm hover:bg-brand-50 focus-visible:ring-white',
};

export default function ButtonLink({
    href,
    variant = 'primary',
    children,
    className = '',
}: ButtonLinkProps) {
    const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${className}`;

    // In-page anchors use a native link so the browser handles smooth scrolling.
    if (href.startsWith('#')) {
        return (
            <a href={href} className={classes}>
                {children}
            </a>
        );
    }

    return (
        <Link href={href} className={classes}>
            {children}
        </Link>
    );
}
