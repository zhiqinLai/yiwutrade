// app/search/page.js


import { Skeleton } from 'antd'
import DataBoundary from '@/components/DataBoundary'
import './search.scss'
import { fetchServerData } from '@/lib/utils'
import TopNav from './components/top_nav';
import Suppliers from './components/suppliers';
import Product from './components/product';
import Infinity from './components/identifying';
import { decryptData } from '@/lib/utils'

export async function generateMetadata({ params, searchParams }) {
    // const type = searchParams.type;
    // const searchKey = searchParams.searchKey;

    const { type, searchKey, catId } = await searchParams

    let value;
    if (type === 'identifying') {
        value = 'Identify maps and search for goods';
    } else {
        value = searchKey || ''; // 处理searchKey未定义的情况
    }

    let title, keywords, description;

    if (type === 'products' || type === 'identifying') {
        title = `${value}, YIWU ${value}, China ${value}, ${value} Manufacturers, YiwuTrade`;
        keywords = `${value}, YIWU ${value}, China ${value}, ${value} Manufacturers`;
        description = `China ${value} and ${value} manufacturer directory. B2B Trade platform for China ${value} manufacturers and global ${value} buyers provided by YiwuTrade.`;
    } else {
        title = `${value}, YIWU ${value}, China ${value}, ${value} Manufacturers, China ${value} Suppliers`;
        keywords = `YIWU ${value}, China ${value}, ${value} Manufacturers Directory, ${value} Manufacturers, ${value} Suppliers`;
        description = `China ${value} and ${value} manufacturer directory. B2B Trade platform for China ${value} manufacturers and global ${value} buyers provided by YiwuTrade.`;
    }

    return {
        title,
        keywords,
        description,
    };
}


export default async function ShopDetail({ params, searchParams }) {

    const { type, searchKey, catId } = await searchParams;

    let searchType = 0;

    if (type == 'suppliers') {
        searchType = 1
    } else if (type == 'identifying') {
        searchType = 2
    }


    let getProductData = {
        searchKeyword: searchKey,
        keywordType: catId ? 1 : 0,
        catId,
        pageNo: 1,
        pageSize: 20,
    }

    let getFilterData = {
        type: searchType,
        searchKeyword: searchKey,
        catId,
        keywordType: catId ? 1 : 0,
        lang: 'en'
    }

    let getSupplierData = {
        searchKeyword: searchKey,
        pageNo: 1,
        pageSize: 20,
    }


    let productData, filterData, suppliersData, imageUrl;


    if (searchType == 0) {
        // 服务端并行获取数据
        [productData, filterData] = await Promise.all([
            fetchServerData('mtop.search.yibuy.product.search', { data: getProductData, v: '2.0' }), // 961014_yibuy搜索产品列表接口
            fetchServerData('mtop.search.getFilterConditions', { data: getFilterData, v: '3.0' }), // 810006_V3_获取筛选条件接口
        ])

    } else if (searchType == 1) {
        [suppliersData] = await Promise.all([
            fetchServerData('mtop.search.yibuy.shop.search', { data: getSupplierData, v: '2.0' }), // 961015_yibuy搜商铺列表接口
        ])
    } else {
        imageUrl = decryptData(searchKey);
    }


    return (
        <div className='search_container'>

            {searchType != 2 && <TopNav searchType={searchType} />}

            <DataBoundary
                loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
                errorFallback={<div className="text-yellow-500">加载失败</div>}
            >
                {
                    searchType == 0 ?
                        <Product
                            initialError={productData?.error}
                            productData={productData?.data}
                            searchKeyword={searchKey}
                            filterData={filterData?.data}
                            keywordType={catId ? 1 : 0}
                        />
                        :

                        searchType == 1 ?
                            <Suppliers
                                initialError={suppliersData?.error}
                                suppliersData={suppliersData?.data}
                                searchKeyword={searchKey}
                            />
                            :
                            <Infinity imageUrl={imageUrl} />

                }
            </DataBoundary>
        </div>
    );
}

export const revalidate = 3600; // 1小时重新生成页面