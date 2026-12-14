// app/shop/[id]/page.js


import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import './shop.scss'
import TopInfo from './components/topInfo/topInfo'
import ClientWrapper from './ClientWrapper'
import { fetchServerData } from '@/lib/utils'

export async function generateMetadata({ params }) {

    try {
        const { id } = await params;
        const [shopInfo] = await Promise.all([
            fetchServerData('mtop.shop.store.getShopDetailV5Index', { data: { shopId: id, lang: 'en' } }), // 301006_2_1_app5.0 获取商铺详情首页
        ])

        const { name } = shopInfo.data;

        return {
            title: name ? `${name}` : 'Store Details',
        };
    } catch (error) {
        console.log("🚀 ~ generateMetadata ~ error:", error)
    }

}


export default async function ShopDetail({ params }) {

    const { id } = await params

    // 服务端并行获取数据
    const [shopInfoDetails, sellerProducts, factoryInfo, shopInfo] = await Promise.all([
        fetchServerData('mtop.shop.store.getShopDetailV5Info', { data: { shopId: id, lang: 'en' } }), // 301006_2_2_app5.0 获取商铺详情首页商铺信息
        fetchServerData('mtop.search.getSellerProducts4Buyer', { data: { shopId: id, pageNo: 1, pageSize: 20, lang: 'en' } }), // 810014_获取商户产品列表接口（采购商端用）
        fetchServerData('mtop.shop.industrialBelt.factory.info', { data: { id }, v: '2.0' }), // 952001_H5、App工厂详情
        fetchServerData('mtop.shop.store.getShopDetailV5Index', { data: { shopId: id, lang: 'en' } }), // 301006_2_1_app5.0 获取商铺详情首页
    ])


    const [cateList] = await Promise.all([

        fetchServerData('mtop.prod.category.list4Buyer', { data: { shopId: id } }), // 301211_产品分类统计
        // fetchServerData('mtop.search.app.product.inshop.buyer.search', { data: { shopId: id, lang: 'en', pageNo: 1, pageSize: 20 } }), // 810018_搜索商铺内产品列表（app端采购商用）

    ])

    return (
        <div className='shop_container'>
            <DataBoundary
                loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                errorFallback={<div className="text-yellow-500">加载失败</div>}
            >
                <TopInfo shopInfoDetails={shopInfoDetails.data} shopId={id} />
                <ClientWrapper
                    factoryInfo={factoryInfo.data}
                    initialError={factoryInfo?.error}
                    shopId={id}
                    sellerProducts={sellerProducts?.data?.list}

                    shopInfo={shopInfo?.data}
                    shopInfoDetails={shopInfoDetails.data}

                    productsData={sellerProducts?.data}
                    initialError2={sellerProducts?.error}
                    cateList={cateList?.data}
                />
            </DataBoundary>
        </div>
    );
}