
// src/app/(buyer)/buyer/favorites/components/product.js

import ProductItem from "@/components/common/ProductItem/product";
import { Flex, Pagination, ConfigProvider, Empty } from "antd";
import { useEffect, useState } from "react"
import { useApi } from '@/context/hooks/useApi';


export default function Products() {

    const api = useApi();

    const [list, setList] = useState([]);
    const [page, setPage] = useState({ currentPage: 1, totalCount: 0 });
    const [currentPage, setCurrentPage] = useState(1); // 新增分页状态


    useEffect(() => {

        const controller = new AbortController();
        const fetchData = async () => {
            const dataParams = {
                lang: 'en',
                pageNum: currentPage, // 使用当前分页
                pageSize: 20,
            };
            try {
                const res = await api.authGet(
                    'mtop.shop.prod.favorites',
                    { data: dataParams, signal: controller.signal }, { v: '3.0' },
                );

                if (res?.list.length > 0) {
                    res?.list.forEach((item) => {
                        item.pic = item?.pic?.p || item?.pic;
                    });
                }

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
    }, [currentPage]); // 添加 currentPage 作为依赖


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