// app/(industrialBelt)/layout.js

import Script from 'next/script';
import IndustrialBeltHeader from '@/components/header/IndustrialBeltHeader'
import './layout.scss';

export default function MainLayout({ children }) {
    return (
        <div className='industrial-belt-layout'>

            <Script
                strategy="afterInteractive" // 在页面可交互后加载
                id="amap-loader-script"
                src='https://webapi.amap.com/loader.js'
            />

            {/* <Script src="https://webapi.amap.com/maps?v=1.4.15&key=38a3bc90861e7b651807b7e5dc08e0d3" /> */}

            <IndustrialBeltHeader />
            <main className="main-container">
                {children}
            </main>
        </div>
    );
}