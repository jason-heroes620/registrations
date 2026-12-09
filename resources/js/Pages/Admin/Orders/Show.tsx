import StatusBadge from '@/Components/StatusBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head, Link } from '@inertiajs/react';

interface OrderDetail {
    id: number;
    order_no: string;
    description: string | null;
    sub_total: number | string;
    discount_price: number | string;
    charges_total: number | string;
    total_price: number | string;
    is_paid: boolean;
    is_active: boolean;
    created_at: string | null;
}

interface OrderRegistration {
    id: number;
    name: string;
    email: string;
    contact_no: string;
    has_pet: boolean;
    pet_name: string | null;
    pet_type: string | null;
    payment_status: string;
}

interface OrderEvent {
    id: number;
    name: string;
    slug: string;
}

interface OrderPayment {
    id: number;
    transaction_id: string | null;
    payment_amount: number | string;
    payment_date: string | null;
    payment_method: string | null;
    issuing_bank: string | null;
    payment_status: boolean;
    created_at: string | null;
}

export default function OrdersShow({
    order,
    registration,
    event,
    payments,
}: PageProps<{
    order: OrderDetail;
    registration: OrderRegistration | null;
    event: OrderEvent | null;
    payments: OrderPayment[];
}>) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Order Details
                    </h2>
                    <StatusBadge
                        status={order.is_paid ? 'paid' : 'pending'}
                        label={order.is_paid ? 'Paid' : 'Unpaid'}
                    />
                </div>
            }
        >
            <Head title={`Order ${order.order_no}`} />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <Link
                            href={route('admin.orders.index')}
                            className="text-sm font-medium text-indigo-600 hover:underline"
                        >
                            &larr; Back to Orders
                        </Link>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                                <div className="border-b border-gray-200 px-6 py-4">
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Order Summary
                                    </h3>
                                </div>
                                <dl className="divide-y divide-gray-100 px-6 py-2 text-sm">
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Order No.
                                        </dt>
                                        <dd className="font-mono text-xs font-medium text-gray-900">
                                            {order.order_no}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Description
                                        </dt>
                                        <dd className="text-right text-gray-800">
                                            {order.description ?? '—'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Sub Total
                                        </dt>
                                        <dd className="text-gray-800">
                                            {formatCurrency(order.sub_total)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Discount
                                        </dt>
                                        <dd className="text-gray-800">
                                            -{formatCurrency(order.discount_price)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Charges
                                        </dt>
                                        <dd className="text-gray-800">
                                            {formatCurrency(order.charges_total)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="font-medium text-gray-700">
                                            Total
                                        </dt>
                                        <dd className="font-semibold text-gray-900">
                                            {formatCurrency(order.total_price)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <dt className="text-gray-500">
                                            Created
                                        </dt>
                                        <dd className="text-gray-800">
                                            {formatDateTime(order.created_at)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                <div className="border-b border-gray-200 px-6 py-4">
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Transactions
                                    </h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Transaction ID
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Amount
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Method
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Bank
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Date
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {payments.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-4 py-10 text-center text-sm text-gray-500"
                                                    >
                                                        No payment attempts
                                                        recorded yet.
                                                    </td>
                                                </tr>
                                            ) : (
                                                payments.map((payment) => (
                                                    <tr key={payment.id}>
                                                        <td className="px-4 py-3 font-mono text-xs text-gray-700">
                                                            {payment.transaction_id ??
                                                                '—'}
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-gray-900">
                                                            {formatCurrency(
                                                                payment.payment_amount,
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-700">
                                                            {payment.payment_method ??
                                                                '—'}
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-700">
                                                            {payment.issuing_bank ??
                                                                '—'}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-gray-500">
                                                            {formatDateTime(
                                                                payment.payment_date,
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <StatusBadge
                                                                status={
                                                                    payment.payment_status
                                                                        ? 'paid'
                                                                        : 'failed'
                                                                }
                                                                label={
                                                                    payment.payment_status
                                                                        ? 'Success'
                                                                        : 'Failed'
                                                                }
                                                            />
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Customer
                                </h3>
                                {registration ? (
                                    <dl className="mt-3 space-y-3 text-sm">
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-gray-400">
                                                Name
                                            </dt>
                                            <dd className="font-medium text-gray-900">
                                                {registration.name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-gray-400">
                                                Email
                                            </dt>
                                            <dd className="text-gray-800">
                                                {registration.email}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-gray-400">
                                                Contact
                                            </dt>
                                            <dd className="font-mono text-xs text-gray-800">
                                                {registration.contact_no}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-gray-400">
                                                Registration
                                            </dt>
                                            <dd>
                                                <StatusBadge
                                                    status={
                                                        registration.payment_status
                                                    }
                                                />
                                            </dd>
                                        </div>
                                        {registration.has_pet && (
                                            <div>
                                                <dt className="text-xs uppercase tracking-wider text-gray-400">
                                                    Pet
                                                </dt>
                                                <dd className="text-gray-800">
                                                    {registration.pet_type ??
                                                        'Pet'}
                                                    {registration.pet_name
                                                        ? ` — ${registration.pet_name}`
                                                        : ''}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                ) : (
                                    <p className="mt-3 text-sm text-gray-500">
                                        No registration linked.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Event
                                </h3>
                                {event ? (
                                    <div className="mt-3 space-y-3 text-sm">
                                        <p className="font-medium text-gray-900">
                                            {event.name}
                                        </p>
                                        <Link
                                            href={route(
                                                'events.show',
                                                event.slug,
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                        >
                                            View event page
                                        </Link>
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-gray-500">
                                        No event linked.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
