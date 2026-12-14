// app/(buyer)/layout.tsx
import Footer from '@/components/footer';
import InquiryHeader from '@/components/header/InquiryHeader';
import './layout.scss';

export default function MainLayout({ children }) {
    return (
        <div className='inquiry-layout'>
            <InquiryHeader />
            <main className="main-container">
                {children}
            </main>
            <Footer />
        </div>
    );
}