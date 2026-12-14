
// src/app/shop/[id]/components/products/products.js

import ProductItem from "@/components/common/ProductItem/product";
import useClientFetch from "@/context/hooks/useClientFetch"
import { Flex, Pagination, ConfigProvider, Empty } from "antd";
import { useEffect, useState, useRef } from "react"
import { createClientService } from '@/lib/http/client';
import { isNull } from "@/lib/utils";


export default function Products({ shopId, productsData, initialError2, cateId, keyword }) {


    const { data, error } = useClientFetch({
        apiName: 'mtop.search.getSellerProducts4Buyer',
        params: { shopId, lang: 'en', pageNo: 1, pageSize: 20 },
        initialData: productsData,
        initialError: initialError2
    })

    if (error) throw error;


    const [list, setList] = useState(data?.list || []);
    const [page, setPage] = useState(data?.page || { currentPage: 1, totalCount: 0 });
    const [currentPage, setCurrentPage] = useState(1); // 新增分页状态
    const isInitialRender = useRef(true); // 用于避免初次渲染时重复请求


    useEffect(() => {

        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const controller = new AbortController();
        const fetchData = async () => {
            const dataParams = {
                shopId,
                lang: 'en',
                pageNo: currentPage, // 使用当前分页
                pageSize: 20,
                keyword,
                ...(cateId !== 0 && { shopCateId: cateId })
            };
            try {
                const res = await createClientService().get(
                    'mtop.search.getSellerProducts4Buyer',
                    { data: dataParams, signal: controller.signal }
                );
                setList(res?.list || []);
                setPage(res?.page || { currentPage: 1, totalCount: 0 });
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Fetch products error:', error);
                }
            }
        };

        fetchData();

        return () => controller.abort();
    }, [cateId, keyword, currentPage]); // 添加 currentPage 作为依赖


    return (
        <div className="products">
            {list.length > 0 ? <>
                <Flex align="center" wrap className="products_list">
                    {list.map((item, index) => <ProductItem key={index} item={item} />)}
                </Flex>
                <ConfigProvider
                    theme={{
                        components: {
                            Pagination: {
                                colorPrimary: 'var(--sub-main-color-red)',
                            },
                        }
                    }}>
                    <Pagination
                        align="center"
                        pageSize={20}
                        current={currentPage}
                        total={page.totalCount}
                        showSizeChanger={false}
                        onChange={(page) => setCurrentPage(page)} />
                </ConfigProvider>
            </> : <Empty description="No products found" />}
        </div>
    )
}