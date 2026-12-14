

// app/(buyer)/buyer/favorites/page.js

import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import ClientWrapper from './ClientWrapper'
import './index.scss'

export default async function Favorites() {

    return <div className="favorites_warp">

        <DataBoundary
            loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
            errorFallback={<div className="text-yellow-500">加载失败</div>}
        >
            <ClientWrapper />
        </DataBoundary>

    </div>

}