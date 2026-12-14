

import { fetchServerData } from "@/lib/utils";
import DataBoundary from "@/components/DataBoundary";
import { Skeleton } from "antd";
import './index.scss'
import ClientWarp from "./clientWarp";
import { countryCodes } from '@/lib/countryCodes'

export default async function Profile() {


    const [categoryRange] = await Promise.all([
        // fetchServerData('mtop.cat.i18n.countryCodes'), // 010208_国家编码（国际版）
        fetchServerData('mtop.cat.sysCates', { data: { level: 2 } }),
    ])
    return <DataBoundary
        loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
        errorFallback={<div className="text-yellow-500">加载失败</div>}
    >
        <ClientWarp countryCodes={countryCodes || []} categoryRange={categoryRange?.data || []} />
    </DataBoundary>



}