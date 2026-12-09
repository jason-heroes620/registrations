import DataTable, { DataTableColumn } from '@/Components/DataTable';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { OrderItem, PaginatedData } from '@/types/events';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head, Link, router } from '@inertiajs/react';

interface OrderFilters {
    search: string;
    status: string;
}

export default function OrdersIndex({
    orders,
    filters,
}: PageProps<{
    orders: PaginatedData<OrderItem>;
    filters: OrderFilters;
}>) {
    const loading = useInertiaLoading();

    const visitWithFilters = (partial: Partial<OrderFilters>) => {
        router.get(
            route('admin.orders.index'),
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

    const columns: DataTableColumn<OrderItem>[] = [
        {
            key: 'order_no',
            label: 'Order',
            render: (row) => (
                <Link
                    href={route('admin.orders.show', row.id)}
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
                <div>
                    <p className="font-medium text-gray-900">
                        {row.customer_name ?? '—'}
                    </p>
                    <p className="text-xs text-gray-500">
                        {row.customer_email ?? '—'}
                    </p>
                </div>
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
            key: 'total_price',
            label: 'Total',
            render: (row) => (
                <span className="font-medium text-gray-900">
                    {formatCurrency(row.total_price)}
                </span>
            ),
        },
        {
            key: 'is_paid',
            label: 'Payment',
            render: (row) => (
                <StatusBadge
                    status={row.is_paid ? 'paid' : 'pending'}
                    label={row.is_paid ? 'Paid' : 'Unpaid'}
                />
            ),
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (row) => (
                <span className="text-xs text-gray-500">
                    {formatDateTime(row.created_at)}
                </span>
            ),
        },
        {
            key: 'actions',
            label: '',
            className: 'text-right whitespace-nowrap',
            headerClassName: 'text-right',
            render: (row) => (
                <Link
                    href={route('admin.orders.show', row.id)}
                    className="rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                >
                    View
                </Link>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Orders
                </h2>
            }
        >
            <Head title="Orders" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Manage Orders
                        </h3>
                        <p className="text-sm text-gray-500">
                            Review orders created from event registrations and
                            their payment status.
                        </p>
                    </div>

                    <DataTable
                        columns={columns}
                        paginated={orders}
                        search={filters.search}
                        searchPlaceholder="Search by order no, name, or email..."
                        onSearch={(value) => visitWithFilters({ search: value })}
                        loading={loading}
                        emptyMessage="No orders found."
                        toolbar={
                            <select
                                aria-label="Filter by payment status"
                                value={filters.status}
                                onChange={(e) =>
                                    visitWithFilters({ status: e.target.value })
                                }
                                className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">All Payments</option>
                                <option value="paid">Paid</option>
                                <option value="unpaid">Unpaid</option>
                            </select>
                        }
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
