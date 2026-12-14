// app/(main)/foreignersServicesFill/page.js

import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'

import './index.scss'
import FillInfo from './fillInfo';


export async function generateMetadata() {
    return {
        title: 'Submit service requirement',
    };
}


export default async function FillInfoServices({ params, searchParams }) {


    return (
        <div className='fill_info_services_warp'>

            <div className='top_banner'>
                <div className='box_warp'>
                    <h2>Please fill in as complete information as possible</h2>
                </div>
            </div>

            <div className='box_warp'>
                <div className='content_box '>
                    <div className='content'>
                        <DataBoundary
                            loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                            errorFallback={<div className="text-yellow-500">加载失败</div>}
                        >
                            <FillInfo />
                        </DataBoundary>
                    </div>
                </div>
            </div>

        </div>

    );
}