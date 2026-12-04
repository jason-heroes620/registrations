export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
}

export interface SharedPageProps {
    auth: {
        user: User;
    };
    flash?: FlashMessages;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & SharedPageProps;
