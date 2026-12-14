


import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import { fetchServerData } from '@/lib/utils'
import { countryCodes } from '@/lib/countryCodes'
import './index.scss'
import Send from './send';


export async function generateMetadata() {
    return {
        title: 'Send Inquiry',
    };
}

export default async function Page() {

    // const [countryCodes] = await Promise.all([
    //     fetchServerData('mtop.cat.i18n.countryCodes',), // 010208_国家编码（国际版）
    // ])


    return (
        <div className="send_warp box_warp">
            <div className="title">Send Inquiry</div>
            <div className="content_bx">

                <div className='content'>
                    <DataBoundary
                        loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                        errorFallback={<div className="text-yellow-500">加载失败</div>}
                    >
                        <Send countryCodes={countryCodes || []} />
                    </DataBoundary>
                </div>
            </div>
        </div>
    );
}