

import { Skeleton } from 'antd'
import WaterfallList from './components/WaterfallList';
import { fetchServerData } from '@/lib/utils'
import DataBoundary from '@/components/DataBoundary'

import './index.scss'


export default async function ProductStock() {

    const [sysCates, stockData] = await Promise.all([
        fetchServerData('mtop.cat.sysCates', { data: { level: 2 } }),
        fetchServerData('mtop.inventory.i18n.more', { data: { sysCateId: "", keyword: "", pageNum: 1, pageSize: 20 } }),

    ])
    const modifiedSysCates = [...sysCates.data];

    const hasRecommend = modifiedSysCates.some(item => item.v === '-1');
    const hasAll = modifiedSysCates.some(item => item.v === '');

    if (!hasRecommend) {
        modifiedSysCates.unshift({
            v: '-1',
            n: 'Recommend',
            l: 2,
        });
    }

    if (!hasAll) {
        modifiedSysCates.unshift({
            v: '',
            n: 'All',
            l: 2,
        });
    }
    return (
        <div className="product_stock_warp">

            <div className='stock_banner'></div>

            <div className='stock_content box_warp'>

                <h1 className='page_title'>Products in Stock</h1>



                <DataBoundary
                    loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                    errorFallback={<div className="text-yellow-500">加载失败</div>}
                >
                    <WaterfallList initialData={stockData?.data || []}
                        initialError={stockData?.error}
                        initialPagination={stockData?.data?.page || { currentPage: 1, totalCount: 0 }}
                        sysCates={modifiedSysCates} />
                </DataBoundary>
            </div>


        </div>
    );
}