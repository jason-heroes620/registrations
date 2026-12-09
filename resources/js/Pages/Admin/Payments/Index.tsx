import DataTable, { DataTableColumn } from '@/Components/DataTable';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { PaginatedData, PaymentItem } from '@/types/events';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head, Link, router } from '@inertiajs/react';

interface PaymentFilters {
    search: string;
    status: string;
}

export default function PaymentsIndex({
    payments,
    filters,
}: PageProps<{
    payments: PaginatedData<PaymentItem>;
    filters: PaymentFilters;
}>) {
    const loading = useInertiaLoading();

    const visitWithFilters = (partial: Partial<PaymentFilters>) => {
        router.get(
            route('admin.payments.index'),
            {
                ...filters,
                ...partial,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const columns: DataTableColumn<PaymentItem>[] = [
        {
            key: 'order_no',
            label: 'Order',
            render: (row) => (
                <Link
                    href={route('admin.orders.show', row.order_id)}
                    className="font-mono text-xs font-medium text-indigo-600 hover:underline"
                >
                    {row.order_no}
                </Link>
            ),
        },
        {
            key: 'customer',
            label: 'Customer',
            render: (row) => (
                <span className="text-gray-700">
                    {row.customer_name ?? '—'}
                </span>
            ),
        },
        {
            key: 'event_name',
            label: 'Event',
            render: (row) => (
                <span className="text-gray-700">{row.event_name ?? '—'}</span>
            ),
        },
        {
            key: 'transaction_id',
            label: 'Transaction',
            render: (row) => (
                <span className="font-mono text-xs text-gray-700">
                    {row.transaction_id ?? '—'}
                </span>
            ),
        },
        {
            key: 'payment_amount',
            label: 'Amount',
            render: (row) => (
                <span className="font-medium text-gray-900">
                    {formatCurrency(row.payment_amount)}
                </span>
            ),
        },
        {
            key: 'payment_method',
            label: 'Method',
            render: (row) => (
                <div className="text-xs text-gray-600">
                    <div>{row.payment_method ?? '—'}</div>
                    {row.issuing_bank && (
                        <div className="text-gray-400">{row.issuing_bank}</div>
                    )}
                </div>
            ),
        },
        {
            key: 'payment_date',
            label: 'Date',
            render: (row) => (
                <span className="text-xs text-gray-500">
                    {formatDateTime(row.payment_date ?? row.created_at)}
                </span>
            ),
        },
        {
            key: 'payment_status',
            label: 'Status',
            render: (row) => (
                <StatusBadge
                    status={row.payment_status ? 'paid' : 'failed'}
                    label={row.payment_status ? 'Success' : 'Failed'}
                />
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Payments
                </h2>
            }
        >
            <Head title="Payments" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Payment Transactions
                        </h3>
                        <p className="text-sm text-gray-500">
                            Every payment attempt returned by the iPay88
                            gateway, including failed payments.
                        </p>
                    </div>

                    <DataTable
                        columns={columns}
                        paginated={payments}
                        search={filters.search}
                        searchPlaceholder="Search by order no or transaction id..."
                        onSearch={(value) => visitWithFilters({ search: value })}
                        loading={loading}
                        emptyMessage="No payments recorded yet."
                        toolbar={
                            <select
                                aria-label="Filter by status"
                                value={filters.status}
                                onChange={(e) =>
                                    visitWithFilters({ status: e.target.value })
                                }
                                className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">All Statuses</option>
                                <option value="success">Success</option>
                                <option value="failed">Failed</option>
                            </select>
                        }
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
