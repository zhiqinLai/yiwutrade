// app/productdetail/[id]/page.js

import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import { fetchServerData } from '@/lib/utils'
import Product from './product'
import './product.scss'


export async function generateMetadata({ params }) {

    try {

        const { id } = await params;

        const [product] = await Promise.all([
            fetchServerData('mtop.deal.common.prodDetailV51', { data: { prodId: id, lang: 'en' } }), // 504008_3_app5.1商品详情（不包括描述）
        ])

        const { name, shopName } = product.data;

        return {
            title: name ? `${name}_${shopName}` : 'Product Details',
            description: `For wholesale procurement of small commodities, go to yiwuTrade. YiwuTrade provides you with a massive supply of high-quality goods such as ${name}, gathering 75000 high-quality suppliers in Yiwu Small Commodity Wholesale Market. It has a first-hand supply of strong factory alliances from all over the country, and handles foreign trade orders and inventory, making your procurement faster and more efficient`,
        };

    } catch (error) {
        console.log("🚀 ~ generateMetadata ~ error:", error)

    }
}


export default async function ProductDetail({ params }) {

    const { id } = await params

    // 服务端并行获取数据
    const [product, prodDesc] = await Promise.all([
        fetchServerData('mtop.deal.common.prodDetailV51', { data: { prodId: id, lang: 'en' } }), // 504008_3_app5.1商品详情（不包括描述）
        fetchServerData('mtop.deal.common.prodDesc', { data: { prodId: id, lang: 'en' } }), // 504008_4_app5.1商品详情（描述
    ])
    return (
        <DataBoundary
            loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
            errorFallback={<div className="text-yellow-500">加载失败</div>}
        >
            {/* <RecommendShop initialData={product.data} initialError={product?.error} /> */}
            <Product productData={product.data} initialError={product?.error} prodId={id} prodDesc={prodDesc} />
        </DataBoundary>
    );
}