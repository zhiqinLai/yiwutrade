// app/(shop)/layout.tsx
import Footer from '@/components/footer';
import ShopHeader from '@/components/header/ShopHeader';

export default function MainLayout({ children }) {
    return (
        <>
            <ShopHeader />
            <main className="main-container">{children}</main>
            <Footer />
        </>
    );
}