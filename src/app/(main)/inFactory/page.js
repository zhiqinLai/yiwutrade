// app/InFactory/page.js


import { Flex, Skeleton, Typography } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import { fetchServerData } from '@/lib/utils'

import './index.scss'
import Image from 'next/image';
import Information from './information';
import { countryCodes } from '@/lib/countryCodes'


export async function generateMetadata() {
    return {
        title: 'On-site factory inspection',
    };
}


export default async function InFactory({ params, searchParams }) {

    const { id } = await searchParams;

    let shopDetail = {}, factoryInfo = {}, data = {};

    if (id) {
        [shopDetail, factoryInfo] = await Promise.all([
            fetchServerData('mtop.shop.store.getShopDetailV5Index', { data: { shopId: id }, }), // 301006_2_1_app5.0 获取商铺详情首页
            // fetchServerData('mtop.shop.industrialBelt.factory.info', { data: { id }, }), // 952001_H5、App工厂详情
        ])
    }

    // const [factoryInitData] = await Promise.all([
    //     fetchServerData('mtop.user.yibuy.onSiteFactoryInit', { data: { shopId: id }, }), // 961023__验厂初始化
    //     // fetchServerData('mtop.cat.i18n.countryCodes',), // 010208_国家编码（国际版）
    // ])

    return (
        <div className='in_factory_container'>

            <div className='top_banner'>
                <div className='box_warp'>
                    <h2>On-site factory inspection service</h2>
                </div>
            </div>

            <div className='box_warp'>


                <div className='content_warp'>
                    <DataBoundary
                        loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                        errorFallback={<div className="text-yellow-500">加载失败</div>}
                    >
                        <Information countryCodes={countryCodes || []} shopId={id || ''} shopDetail={shopDetail} />
                    </DataBoundary>

                </div>
            </div>

        </div>
    );
}