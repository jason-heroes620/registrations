import { Head, Link } from '@inertiajs/react';

export default function Error() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
            <Head title="Something Went Wrong" />

            <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <svg
                        className="h-9 w-9"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                        />
                    </svg>
                </div>

                <h1 className="mt-5 text-2xl font-bold text-gray-900">
                    Something Went Wrong
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    We couldn&apos;t find the registration you were looking for.
                    The link may be incorrect, incomplete, or no longer valid.
                </p>

                <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5 text-left text-sm text-gray-600">
                    <p className="font-medium text-gray-700">
                        What you can do:
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                        <li>Make sure you opened the full link from your email.</li>
                        <li>Return to the home page and browse the event again.</li>
                        <li>Contact the organiser if the problem continues.</li>
                    </ul>
                </div>

                <div className="mt-6">
                    <Link
                        href={route('home')}
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                        <svg
                            className="mr-2 h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.25 12l8.954-8.955a1.5 1.5 0 012.122 0l8.954 8.955M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                            />
                        </svg>
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
