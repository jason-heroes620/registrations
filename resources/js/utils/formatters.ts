export function formatCurrency(amount: string | number): string {
    const numeric = Number(amount);
    if (Number.isNaN(numeric) || numeric <= 0) {
        return '0.00';
    }
    return `RM ${numeric.toFixed(2)}`;
}

export function formatDateTime(value?: string | null): string {
    if (!value) {
        return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return new Intl.DateTimeFormat('en-MY', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
    }).format(date);
}

export function formatDate(value?: string | null): string {
    if (!value) {
        return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return new Intl.DateTimeFormat('en-MY', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(date);
}

export function toDateTimeLocalInput(value?: string | null): string {
    if (!value) {
        return '';
    }
    const date = new Date(value);

    // Validate the date
    if (isNaN(date.getTime())) {
        return '';
    }

  const year    = date.getUTCFullYear();
  const month   = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day     = String(date.getUTCDate()).padStart(2, '0');
  const hours   = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
