// app/(main)/layout.tsx
import Footer from '@/components/footer';
import MainHeader from '@/components/header/MainHeader';

export default function MainLayout({ children }) {
    return (
        <>
            <MainHeader />
            <main className="main-container">{children}</main>
            <Footer />
        </>
    );
}