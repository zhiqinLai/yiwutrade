// app/page.js

import { Skeleton, Flex } from 'antd'

import DataBoundary from '@/components/DataBoundary'

import "./home.scss"
import Banner from './components/banner';
import Featured from './components/featured'
import Image from 'next/image'
import JustForYouWrapper from '@/components/justForYou/index'
import Suppliers from './components/suppliers'
import Quotatios from './components/quotations/quotations'
import AdBooth from './components/adBooth'
import Cyd from './components/cyd'
import AsyncSection from '@/components/common/AsyncSection'
import { fetchServerData } from '@/lib/utils'
import ImageHotspot from './components/ImageHotspot';

// export async function generateMetadata() {
//     return {
//         title: "Home",
//     };
// }


// 创建带骨架屏的容器组件
const SectionContainer = ({ children, title, className = '' }) => (
    <div className={`section-container ${className}`}>
        <DataBoundary
            loadingFallback={<SectionSkeleton title={title} />}
            errorFallback={<div className="error-section"></div>}
        >
            {children}
        </DataBoundary>
    </div>
)

const SectionSkeleton = ({ title }) => (
    <div className="section-skeleton">
        {title && <div className="skeleton-title"><Skeleton.Input active /></div>}
        <Skeleton active paragraph={{ rows: 3 }} />
    </div>
)

export const dynamic = 'force-dynamic';


export default async function Home() {
    // 服务端并行获取数据
    const [banners, adBooth, subCate,] = await Promise.all([
        fetchServerData('mtop.cc.getAdv', { data: { id: 12001 } }), // banner 010301_获取区块内容
        fetchServerData('mtop.cc.getAdv', { data: { id: 12002, allLang: 1 } }), // 钻展位
        fetchServerData('mtop.cat.sysCatLevelApiService', { data: { level: 2 } }), // 010216_获取指定级类目
    ])

    const [cydNav, suppllerRecommend] = await Promise.all([
        fetchServerData('mtop.shop.industrialBelt.navigation.list',), // 952011_PC产业带菜单导航栏
        fetchServerData('mtop.user.yibuy.suppller.recommend',), // 961005_首页供应商推荐
    ])

    let cydDetails = null, cydDetailsList = null;

    if (cydNav.data?.length > 0) {
        [cydDetails, cydDetailsList] = await Promise.all([
            fetchServerData('mtop.shop.pc.cyd.bestShop', { data: { industrialBeltId: cydNav?.data[0]?.industrialBeltId } }),
            fetchServerData('mtop.search.shop.industry.search', { data: { industryUnique: cydNav?.data[0]?.industrialBeltId, pageNo: 1, pageSize: 4 } }),
        ])
    }

    let banner = 'https://img1.baidu.com/it/u=733418214,3903491350&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=313'


    const hotspots = [
        {
            id: 'btn1',
            baseWidth: 3200,  // 设计稿原始宽度
            baseHeight: 1210, // 设计稿原始高度
            x: 1810,          // 在设计稿中的x坐标
            y: 782,          // 在设计稿中的y坐标
            width: 406,      // 在设计稿中的宽度
            height: 150,      // 在设计稿中的高度
            action: 'openAppStore' // 点击执行的动作
        },
        {
            id: 'btn2',
            baseWidth: 3200,
            baseHeight: 1210,
            x: 2266,
            y: 782,
            width: 406,
            height: 150,
            action: 'openGooglePlay'
        }
    ];

    return (
        <div className="home_container">



            <SectionContainer>
                <Banner banner={banners?.data?.items || []} />
            </SectionContainer>

            <Featured subCate={subCate?.data || []} />

            <Cyd cydList={cydNav?.data || []} cydDetails={cydDetails?.data || null} cydDetailsList={cydDetailsList?.data?.shops || []} />

            <AdBooth adBooth={adBooth?.data?.items || []} />

            <Quotatios />

            <Suppliers suppllerRecommend={suppllerRecommend?.data?.shops || []} />

            <JustForYouWrapper />

            <div className='box_warp down_tips_bx'>

                <ImageHotspot
                    src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/home_footer_step_1.png?x-oss-process=image/resize,w_1500"
                    hotspots={hotspots}
                />

            </div>


        </div>
    );
}