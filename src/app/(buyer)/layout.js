// app/(buyer)/layout.tsx
import Footer from '@/components/footer';
import BuyerHeader from '@/components/header/BuyerHeader';
import { Flex } from 'antd';
import './layout.scss';
import BuyerNav from '@/components/common/buyerNav/buyerNav';

export default function MainLayout({ children }) {
    return (
        <div className='buyer-layout'>
            <BuyerHeader />
            <main className="main-container">

                <div className='box_warp'>
                    <Flex>
                        <BuyerNav />
                        <div className='buyer_box'>
                            {children}
                        </div>
                    </Flex>
                </div>
            </main>
            <Footer />
        </div>
    );
}