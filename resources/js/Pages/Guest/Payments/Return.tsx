import StatusBadge from '@/Components/StatusBadge';
import { PageProps } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { Head, Link } from '@inertiajs/react';
import { useEffect } from 'react';
import {EventItem} from '@/types/events';


interface ReturnOrder {
    order_no: string;
    event_name: string | null;
    total_price: number | string;
    is_paid: boolean;
}

export default function PaymentReturn({
    refNo,
    success,
    order,
    event,
}: PageProps<{
    refNo: string;
    status: string;
    success: boolean;
    order: ReturnOrder | null;
    event: EventItem | null;
}>) {

    useEffect(() => {
    // Fires once when the success page loads

        if(success) {
            if (typeof window !== 'undefined' && window.fbq) {
                window.fbq('track', 'Purchase', {
                    content_ids: [event?.slug],
                    content_name: event?.name,
                    content_type: 'product',
                    num_items: 1,
                    value: Number(event?.price),
                    currency: 'MYR',
                }, { eventID: refNo });
            }
        }
    }, [event]);
  
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
            <Head title={success ? 'Payment Successful' : 'Payment Failed'} />

            <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                        success
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-red-100 text-red-600'
                    }`}
                >
                    {success ? (
                        <svg
                            className="h-9 w-9"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.5 12.75l6 6 9-13.5"
                            />
                        </svg>
                    ) : (
                        <svg
                            className="h-9 w-9"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    )}
                </div>

                <h1 className="mt-5 text-2xl font-bold text-gray-900">
                    {success ? 'Payment Successful' : 'Payment Failed'}
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    {success
                        ? 'Thank you! Your payment has been received successfully.'
                        : 'We could not confirm your payment. Please try again or contact the organiser.'}
                </p>

                <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5 text-left text-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <span className="font-medium text-gray-500">
                            Payment Status
                        </span>
                        <StatusBadge
                            status={success ? 'paid' : 'failed'}
                            label={success ? 'Success' : 'Failed'}
                        />
                    </div>

                    <dl className="mt-3 space-y-2">
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">Reference No.</dt>
                            <dd className="break-all text-right font-mono text-xs text-gray-800">
                                {refNo}
                            </dd>
                        </div>

                        {order && (
                            <>
                                {order.event_name && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-gray-500">
                                            Event
                                        </dt>
                                        <dd className="text-right font-medium text-gray-900">
                                            {order.event_name}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4">
                                    <dt className="text-gray-500">Amount</dt>
                                    <dd className="text-right font-medium text-gray-900">
                                        {formatCurrency(order.total_price)}
                                    </dd>
                                </div>
                            </>
                        )}
                    </dl>
                </div>

                <div className="mt-6">
                    <Link
                        href={route('home')}
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
