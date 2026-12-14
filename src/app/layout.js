
import React, { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { AntdRegistry } from '@ant-design/nextjs-registry'; // 默认加载antd的css样式
import 'antd/dist/reset.css'; // 添加这行确保基础样式导入
import '@ant-design/v5-patch-for-react-19'; // 修复React 兼容19版本
import "./globals.css";
import { AntdStyleProvider } from '@/context/AntdStyleProvider'

import { DataProvider } from '@/context/hooks/DataProvider'

import { fetchServerData } from "@/lib/utils";
import { ScrollController } from "@/lib/scrollController";
import NextTopLoader from 'nextjs-toploader';
import { ConfigProvider } from 'antd';



const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata = {
  metadataBase: new URL('https://www.iyiwutrade.com'),
  title: {
    default: "YiwuTrade: Source goods and find manufactories&Suppliers", // 页面未设置时的默认标题
    template: "%s | YiwuTrade", // 页面标题后缀（如 "商品详情 | 我的商城"）
  },
  description: "YiwuTrade is a global B2B platform for online bussiness. It is a platform where buyers and suppliers meet. YiwuTrade also is the official website of China Yiwu markets, which is the world's largest wholesale market of commodity.",
  keywords: ["Manufacturers", "Suppliers", "Exporters", "Importers", "Products", "Trade Leads", "Supplier", "Manufacturer", "Exporter", "Importer", "Products Made in China"],
  referrer: 'origin-when-cross-origin', // 设置 referrer 策略
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: "https://iyiwutrade.com",
    siteName: "iyiwuTrade",
    images: [
      {
        url: "/default-og-image.jpg", // 默认 Open Graph 图片
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({ children }) {

  const [sysCates,] = await Promise.all([
    fetchServerData('mtop.cat.sysCates', { data: { level: 1 } }),
  ])

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>

        <AntdRegistry>
          <AntdStyleProvider>
            <DataProvider data={{ sysCates: sysCates?.data || [] }}>
              <Suspense fallback={null}>
                <NextTopLoader
                  color="#1890ff"
                  height={3}
                />
                <ScrollController />
                {children}
              </Suspense>
            </DataProvider>
          </AntdStyleProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
