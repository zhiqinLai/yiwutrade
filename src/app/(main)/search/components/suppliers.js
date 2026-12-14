// app/search/components/suppliers.js
'use client'
import useClientFetch from '@/context/hooks/useClientFetch'
import { ConfigProvider, Pagination, Empty, Spin } from 'antd'
import { useEffect, useState, useRef } from 'react'
import AsyncSection from '@/components/common/AsyncSection'
import SuppliersItem from '@/components/common/SuppliersItem/suppliersItem'
import { createClientService } from '@/lib/http/client'

export default function Suppliers(props) {
    const { initialError, searchKeyword, suppliersData } = props
    const { data, error } = useClientFetch({
        apiName: 'mtop.search.yibuy.shop.search',
        params: { searchKeyword, lang: 'en', pageNo: 1, pageSize: 20, },
        initialData: suppliersData,
        initialError,
        v: '2.0'
    })

    if (error) throw error;

    const [list, setList] = useState(data?.list || []);

    const [pageNo, setPageNo] = useState(1);
    const [page, setPage] = useState(data?.page || { currentPage: 1, totalCount: 0 });

    const [requestId, setRequestId] = useState(data?.responseId || '');
    const requestIdRef = useRef(requestId); // 使用 ref 跟踪最新值

    const isInitialMount = useRef(true);
    const abortControllerRef = useRef(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        requestIdRef.current = requestId;
    }, [requestId]);

    useEffect(() => {
        // 取消之前的请求（如果存在）
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        if (isInitialMount.current) {
            isInitialMount.current = false;
            return; // 首次渲染不执行
        }

        // 创建新的AbortController
        const controller = new AbortController();
        abortControllerRef.current = controller;


        const fetchData = async () => {
            setLoading(true)

            try {
                const res = await createClientService().get(
                    'mtop.search.yibuy.shop.search',
                    {
                        data: {
                            searchKeyword,
                            lang: 'en',
                            pageNo: pageNo,
                            pageSize: 20,
                            requestId: requestIdRef.current,
                            v: '2.0',
                        },
                        signal: controller.signal
                    },
                    { v: '2.0' }
                );

                // 请求完成后清除controller引用
                abortControllerRef.current = null;

                setRequestId(res?.responseId || '');
                setList(res?.list || []);
                setPage(res?.page || { currentPage: 1, totalCount: 0 });

            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Fetch products error:', error);
                    // 这里可以添加错误处理逻辑，例如显示错误信息
                }
            }
            setLoading(false)
        };

        fetchData();

        // 清理函数：组件卸载时取消请求
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };

    }, [pageNo, searchKeyword])


    return <div className='suppliers_warp'>

        <ConfigProvider
            theme={{
                components: {
                    Radio: {
                        /* 这里是你的组件 token */
                        buttonSolidCheckedActiveBg: 'var(--sub-main-color-red)',
                        buttonSolidCheckedBg: 'var(--sub-main-color-red)',
                        buttonSolidCheckedHoverBg: 'var(--sub-main-color-red)',
                    },
                    Pagination: {
                        colorPrimary: 'var(--sub-main-color-red)',
                    },
                },
            }}
        >

            <div className='box_warp'>

                <Spin spinning={loading}>

                    <AsyncSection className='suppliers_list'>
                        {
                            list.map((item, index) => <SuppliersItem  key={index} item={item} />)
                        }
                    </AsyncSection>
                </Spin>

                {list.length > 0 ? <Pagination
                    align="center"
                    pageSize={20}
                    current={pageNo}
                    total={page.totalCount}
                    showSizeChanger={false}
                    onChange={(page) => setPageNo(page)} /> : <Empty description="No Suppliers found" />}
            </div>
        </ConfigProvider>



    </div>
}
