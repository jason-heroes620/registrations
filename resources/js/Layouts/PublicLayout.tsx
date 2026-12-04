import PublicFooter from '@/Components/Landing/PublicFooter';
import PublicNavbar from '@/Components/Landing/PublicNavbar';
import { PropsWithChildren } from 'react';

interface PublicLayoutProps {
    canLogin: boolean;
    canRegister: boolean;
}

export default function PublicLayout({
    canLogin,
    canRegister,
    children,
}: PropsWithChildren<PublicLayoutProps>) {
    return (
        <div className="flex min-h-screen flex-col bg-white">
            <PublicNavbar canLogin={canLogin} canRegister={canRegister} />
            <main className="flex-1">{children}</main>
            <PublicFooter />
        </div>
    );
}
