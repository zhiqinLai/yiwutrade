// app/InFactory/page.js


import { Flex, Skeleton, Typography } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import { fetchServerData } from '@/lib/utils'


import './index.scss'
import Image from 'next/image';
import Rfq from './rfq';


export async function generateMetadata() {
    return {
        title: 'On-site factory inspection',
    };
}


export default async function RequestQuotations({ params, searchParams }) {


    // const [countryCodes] = await Promise.all([
    //     fetchServerData('mtop.cat.i18n.countryCodes',), // 010208_国家编码（国际版）
    // ])


    return (
        <div className='request_quotations'>

            <div className='top_banner'>
                <div className='box_warp'>
                    <h2>Request for Quotations</h2>
                    <p>Get quotes in 12 hours</p>
                    <p>Match with selected suppliers</p>
                </div>
            </div>

            <div className='content_box box_warp'>

                <div className='content'>
                    <div className='title'>Tell suppliers what you need</div>

                    <DataBoundary
                        loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                        errorFallback={<div className="text-yellow-500">加载失败</div>}
                    >
                        <Rfq />
                    </DataBoundary>
                </div>
            </div>


        </div>
    );
}