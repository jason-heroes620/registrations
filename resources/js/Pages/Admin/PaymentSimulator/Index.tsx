import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface SimulatorOrder {
    id: number;
    order_no: string;
    customer_name: string | null;
    customer_email: string | null;
    event_name: string | null;
    total_price: number | string;
    is_paid: boolean;
}

export default function PaymentSimulatorIndex({
    orders,
    configured,
}: PageProps<{
    orders: SimulatorOrder[];
    configured: boolean;
}>) {
    const loading = useInertiaLoading();
    const [processing, setProcessing] = useState<string | null>(null);

    const runSimulation = (order: SimulatorOrder, outcome: 'success' | 'failure') => {
        const key = `${order.id}-${outcome}`;
        setProcessing(key);

        router.post(
            route('admin.payment-simulator.run'),
            {
                order_no: order.order_no,
                outcome,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(null),
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Payment Simulator
                </h2>
            }
        >
            <Head title="Payment Simulator" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Test Mode
                        </h3>
                        <p className="text-sm text-gray-500">
                            Replay a correctly signed iPay88 callback against
                            the live webhook to verify successful and failed
                            payment handling end to end.
                        </p>
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        <p className="font-medium">
                            Simulations are signed with the configured merchant
                            key and processed exactly like a real callback.
                        </p>
                        <p className="mt-1">
                            Use this only in test environments. A successful
                            simulation marks the order as paid and triggers the
                            confirmation email.
                        </p>
                    </div>

                    {!configured && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                            iPay88 is not configured. Set the merchant code and
                            key before running simulations.
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="relative overflow-x-auto">
                            {loading && (
                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-sm text-gray-500">
                                    Loading...
                                </div>
                            )}

                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Order
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Customer
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Event
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Total
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {orders.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-10 text-center text-sm text-gray-500"
                                            >
                                                No orders available to
                                                simulate.
                                            </td>
                                        </tr>
                                    ) : (
                                        orders.map((order) => (
                                            <tr key={order.id}>
                                                <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">
                                                    {order.order_no}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="text-sm text-gray-900">
                                                        {order.customer_name ??
                                                            '—'}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {order.customer_email ??
                                                            '—'}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-700">
                                                    {order.event_name ?? '—'}
                                                </td>
                                                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                    {formatCurrency(
                                                        order.total_price,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge
                                                        status={
                                                            order.is_paid
                                                                ? 'paid'
                                                                : 'pending'
                                                        }
                                                        label={
                                                            order.is_paid
                                                                ? 'Paid'
                                                                : 'Unpaid'
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                order.is_paid ||
                                                                !configured ||
                                                                processing !==
                                                                    null
                                                            }
                                                            onClick={() =>
                                                                runSimulation(
                                                                    order,
                                                                    'success',
                                                                )
                                                            }
                                                            className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {processing ===
                                                            `${order.id}-success`
                                                                ? 'Processing...'
                                                                : 'Simulate Success'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                order.is_paid ||
                                                                !configured ||
                                                                processing !==
                                                                    null
                                                            }
                                                            onClick={() =>
                                                                runSimulation(
                                                                    order,
                                                                    'failure',
                                                                )
                                                            }
                                                            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {processing ===
                                                            `${order.id}-failure`
                                                                ? 'Processing...'
                                                                : 'Simulate Failure'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
