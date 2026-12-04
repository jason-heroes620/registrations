import LoadingSpinner from '@/Components/LoadingSpinner';
import { PaginatedData } from '@/types/events';
import { router } from '@inertiajs/react';
import { ReactNode, useEffect, useRef, useState } from 'react';

export interface DataTableColumn<T> {
    key: string;
    label: string;
    sortable?: boolean;
    sortKey?: string;
    className?: string;
    headerClassName?: string;
    render: (row: T) => ReactNode;
}

interface DataTableProps<T extends { id: number | string }> {
    columns: DataTableColumn<T>[];
    paginated: PaginatedData<T>;
    search?: string;
    searchPlaceholder?: string;
    onSearch?: (value: string) => void;
    sort?: string;
    direction?: 'asc' | 'desc';
    onSort?: (column: string) => void;
    toolbar?: ReactNode;
    loading?: boolean;
    emptyMessage?: string;
    onPageVisit?: (url: string) => void;
}

function decodePaginationLabel(label: string): string {
    return label
        .replace(/&laquo;\s*/g, '« ')
        .replace(/\s*&raquo;/g, ' »')
        .trim();
}

export default function DataTable<T extends { id: number | string }>({
    columns,
    paginated,
    search = '',
    searchPlaceholder = 'Search...',
    onSearch,
    sort,
    direction = 'asc',
    onSort,
    toolbar,
    loading = false,
    emptyMessage = 'No records found.',
    onPageVisit,
}: DataTableProps<T>) {
    const [searchInput, setSearchInput] = useState(search);
    const isFirstRender = useRef(true);

    useEffect(() => {
        setSearchInput(search);
    }, [search]);

    useEffect(() => {
        if (!onSearch) {
            return;
        }
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = window.setTimeout(() => {
            if (searchInput !== search) {
                onSearch(searchInput);
            }
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const handlePageClick = (url: string | null) => {
        if (!url) {
            return;
        }
        if (onPageVisit) {
            onPageVisit(url);
            return;
        }
        router.get(url, {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {(onSearch || toolbar) && (
                <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                    {onSearch ? (
                        <div className="relative w-full sm:max-w-xs">
                            <svg
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                                />
                            </svg>
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder={searchPlaceholder}
                                className="w-full rounded-lg border-gray-300 py-2 pl-9 pr-3 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>
                    ) : (
                        <div />
                    )}

                    {toolbar && (
                        <div className="flex flex-wrap items-center gap-3">
                            {toolbar}
                        </div>
                    )}
                </div>
            )}

            <div className="relative overflow-x-auto">
                {loading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm">
                            <LoadingSpinner size="sm" />
                            <span>Loading...</span>
                        </div>
                    </div>
                )}

                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {columns.map((col) => {
                                const effectiveSortKey = col.sortKey ?? col.key;
                                const isSorted =
                                    col.sortable && sort === effectiveSortKey;

                                return (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 ${col.headerClassName ?? ''}`}
                                    >
                                        {col.sortable && onSort ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSort(effectiveSortKey)
                                                }
                                                className="group inline-flex items-center gap-1 hover:text-gray-900"
                                            >
                                                <span>{col.label}</span>
                                                <span className="text-gray-400 group-hover:text-gray-700">
                                                    {isSorted
                                                        ? direction === 'asc'
                                                            ? '↑'
                                                            : '↓'
                                                        : '↕'}
                                                </span>
                                            </button>
                                        ) : (
                                            col.label
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {paginated.data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-10 text-center text-sm text-gray-500"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            paginated.data.map((row) => (
                                <tr
                                    key={row.id}
                                    className="transition-colors hover:bg-gray-50/80"
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-4 py-3.5 text-sm text-gray-700 ${col.className ?? ''}`}
                                        >
                                            {col.render(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {paginated.total > 0 && (
                <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/50 px-4 py-3 sm:flex-row">
                    <p className="text-xs text-gray-600">
                        Showing{' '}
                        <span className="font-medium">
                            {paginated.from ?? 0}
                        </span>{' '}
                        to{' '}
                        <span className="font-medium">{paginated.to ?? 0}</span>{' '}
                        of{' '}
                        <span className="font-medium">{paginated.total}</span>{' '}
                        results
                    </p>

                    {paginated.last_page > 1 && (
                        <nav
                            className="flex flex-wrap items-center gap-1"
                            aria-label="Pagination"
                        >
                            {paginated.links.map((link, idx) => {
                                const label = decodePaginationLabel(link.label);
                                return (
                                    <button
                                        key={`${idx}-${label}`}
                                        type="button"
                                        disabled={!link.url || link.active}
                                        onClick={() =>
                                            handlePageClick(link.url)
                                        }
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                            link.active
                                                ? 'bg-indigo-600 text-white'
                                                : link.url
                                                  ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                                                  : 'cursor-not-allowed text-gray-400'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </nav>
                    )}
                </div>
            )}
        </div>
    );
}
