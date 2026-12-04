import ButtonLink from '@/Components/Landing/ButtonLink';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const NAV_LINKS = [
    { label: 'Events', href: '#events' },
    { label: 'About', href: '#about' },
    { label: 'Past Events', href: '#past-events' },
];

interface PublicNavbarProps {
    canLogin: boolean;
    canRegister: boolean;
}

export default function PublicNavbar({
    canLogin,
    canRegister,
}: PublicNavbarProps) {
    const { auth } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur">
            <nav
                aria-label="Main"
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
            >
                <Link
                    href="/"
                    className="flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                    <img
                        src="/images/BonBon-Logo.png"
                        alt="BonBon"
                        className="h-9 w-9"
                    />
                    <span className="text-lg font-bold tracking-tight text-gray-900">
                        BonBon
                    </span>
                </Link>

                <div className="hidden items-center gap-8 md:flex">
                    {NAV_LINKS.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="rounded-md text-sm font-medium text-gray-600 transition-colors hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* <div className="hidden items-center gap-3 md:flex">
                    {auth.user ? (
                        <ButtonLink href={route('dashboard')}>
                            Dashboard
                        </ButtonLink>
                    ) : (
                        <>
                            {canLogin && (
                                <Link
                                    href={route('login')}
                                    className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                                >
                                    Log in
                                </Link>
                            )}
                            {canRegister && (
                                <ButtonLink href={route('register')}>
                                    Register
                                </ButtonLink>
                            )}
                        </>
                    )}
                </div> */}
                <div>
                    
                </div>

                <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    aria-expanded={open}
                    aria-controls="public-mobile-menu"
                    aria-label="Toggle navigation menu"
                    className="inline-flex items-center justify-center rounded-md p-2 text-gray-600 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand md:hidden"
                >
                    <svg
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        {open ? (
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        ) : (
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                            />
                        )}
                    </svg>
                </button>
            </nav>

            {open && (
                <div
                    id="public-mobile-menu"
                    className="border-t border-gray-100 bg-white px-4 py-4 md:hidden"
                >
                    <div className="flex flex-col gap-1">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={() => setOpen(false)}
                                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-brand"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>

                    <div className="mt-3 flex flex-col gap-2 border-t border-gray-100 pt-3">
                        {auth.user ? (
                            <ButtonLink
                                href={route('dashboard')}
                                className="w-full"
                            >
                                Dashboard
                            </ButtonLink>
                        ) : (
                            <>
                                {canLogin && (
                                    <ButtonLink
                                        href={route('login')}
                                        variant="secondary"
                                        className="w-full"
                                    >
                                        Log in
                                    </ButtonLink>
                                )}
                                {canRegister && (
                                    <ButtonLink
                                        href={route('register')}
                                        className="w-full"
                                    >
                                        Register
                                    </ButtonLink>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
