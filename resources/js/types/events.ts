export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export interface EventItem {
    id: number;
    code: string;
    name: string;
    slug: string;
    description: string | null;
    location_name?: string | null;
    location_url?: string | null;
    start_at: string;
    end_at: string;
    status: 'active' | 'inactive';
    price: string | number;
    image_path?: string | null;
    image_url: string | null;
    registrations_count?: number;
    created_at?: string;
}

export interface PetItem {
    id: number;
    name: string;
    is_active: boolean;
    registrations_count?: number;
    created_at?: string;
}

export interface EventRegistrationItem {
    id: number;
    event_id: number;
    event?: Pick<EventItem, 'id' | 'name' | 'slug'> | null;
    name: string;
    email: string;
    contact_no: string;
    has_pet: boolean;
    pet?: Pick<PetItem, 'id' | 'name'> | null;
    pet_name: string | null;
    payment_status: 'paid' | 'pending' | string;
    order_id: number | null;
    order_no: string | null;
    order_total: string | number | null;
    order_url: string | null;
    created_at: string | null;
}

export interface OrderItem {
    id: number;
    order_no: string;
    customer_name: string | null;
    customer_email: string | null;
    event_name: string | null;
    total_price: string | number;
    is_paid: boolean;
    is_active: boolean;
    created_at: string | null;
}

export interface PaymentItem {
    id: number;
    order_id: number;
    order_no: string;
    customer_name: string | null;
    event_name: string | null;
    transaction_id: string | null;
    payment_amount: string | number;
    payment_date: string | null;
    payment_method: string | null;
    issuing_bank: string | null;
    payment_status: boolean;
    created_at: string | null;
}

export interface DashboardStats {
    active_events: number;
    total_registrations: number;
    paid_registrations: number;
}
