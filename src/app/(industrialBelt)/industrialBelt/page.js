
// app/(industrialBelt)/industrialBelt/page.js

import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import './index.scss'
import ClientWrapper from './ClientWrapper'
import { fetchServerData } from '@/lib/utils'

export default async function IndustrialBelt({ params, searchParams }) {

    const { id } = await searchParams;

    let cydInfoDesc = {}, type = 1, cla = 'cyd_base_list_bx';

    const [cydBaseInfo] = await Promise.all([
        fetchServerData('mtop.shop.industrialBelt.navigation.list', { data: { i18n: true, lang: 'en' } }), // 952011_PC产业带菜单栏容
    ])

    if (id) {
        try {
            cydInfoDesc = await fetchServerData('mtop.shop.pc.cyd.map.shopList', { data: { industrialBeltId: id, i18n: true, lang: 'en' } })

            type = 2;
            cla = 'cyd_base_info_bx'
        } catch (error) {
            console.log("🚀 ~ IndustrialBelt ~ error:", error)
        }
    }

    return <div className="industrial_belt_warp">

        <DataBoundary
            loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
            errorFallback={<div className="text-yellow-500">加载失败</div>}
        >
            <ClientWrapper id={id} cydBaseInfo={cydBaseInfo.data} initialError={cydBaseInfo?.error} cydInfoDesc={cydInfoDesc?.data} type={type} cla={cla} />
        </DataBoundary>

    </div>

}