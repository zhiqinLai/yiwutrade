
// src/app/(buyer)/buyer/favorites/components/shop.js

import ProductItem from "@/components/common/ProductItem/product";
import { Flex, Pagination, ConfigProvider, Empty } from "antd";
import { useEffect, useState, useRef } from "react"
import { useApi } from '@/context/hooks/useApi';
import SuppliersItem from "@/components/common/SuppliersItem/suppliersItem";


export default function ShopList() {

    const api = useApi();

    const [list, setList] = useState([]);
    const [page, setPage] = useState({ currentPage: 1, totalCount: 0 });
    const [currentPage, setCurrentPage] = useState(1); // 新增分页状态


    useEffect(() => {

        const controller = new AbortController();
        const fetchData = async () => {
            const dataParams = {
                lang: 'en',
                pageNo: currentPage, // 使用当前分页
                pageSize: 20,
            };
            try {
                // 101001_获取用户关注店铺列表
                const res = await api.authGet(
                    'mtop.user.getFollowShopSearch',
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
    }, [currentPage]); // 添加 currentPage 作为依赖


    return (
        <div className="products">
            {list.length > 0 ? <>
                {list.map((item, index) => <SuppliersItem key={index} item={item} len={3}/>)}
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