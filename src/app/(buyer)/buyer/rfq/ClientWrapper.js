// app/(buyer)/buyer/favorites/ClientWrapper.js
'use client'

import { ConfigProvider, Empty, Flex, Pagination, Row, Col, Typography, Image, Space } from 'antd';
import { useState, useEffect, useRef, useCallback } from 'react'
import Tabs from './components/tabs'
import { useApi } from '@/context/hooks/useApi';
import Details from './components/details';
import ModalClose from './components/modalClose';

export default function ClientWrapper() {
    const [activeIndex, setActiveIndex] = useState(0);

    const api = useApi();


    const [list, setList] = useState([]);
    const [page, setPage] = useState({ currentPage: 1, totalCount: 0 });
    const [currentPage, setCurrentPage] = useState(1); // 新增分页状态

    const refDetails = useRef(null);

    const refModalClose = useRef(null);

    const [rfqToClose, setRfqToClose] = useState(null);

    // 封装数据获取逻辑，使用 useCallback 优化
    const fetchData = useCallback(async (signal) => {
        const dataParams = {
            lang: 'en',
            pn: currentPage,
            ps: 20,
        };

        if (activeIndex !== 0) {
            dataParams.s = activeIndex;
        }

        try {
            const res = await api.authGet(
                'mtop.order.business.mySubjects',
                { data: dataParams, signal },
                { cache: false }
            );
            setList(res?.list || []);
            setPage(res?.page || { currentPage: 1, totalCount: 0 });
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Fetch products error:', error);
            }
        }
    }, [currentPage, activeIndex, api]); // 依赖项包括 api


    useEffect(() => {
        // 创建 AbortController 用于取消请求
        const controller = new AbortController();

        // 调用 fetchData 并传入取消信号
        fetchData(controller.signal);

        // 清理函数：组件卸载时取消未完成的请求
        return () => controller.abort();
    }, [fetchData]); // 依赖 fetchData 函数


    const getDetails = (id) => {
        refDetails.current?.showDrawer(id);
    };

    const handleClose = (id) => {
        refModalClose.current?.showModal(id);
    }

    const openCloseModal = (id) => {
        setRfqToClose(id);
        refModalClose.current?.showModal(id);
    }

    const handleRepublish = (id) => {
        window.open(`/rfq?id=${id}`, '_blank');
    }

    // 新增关闭成功回调
    const handleCloseSuccess = () => {
        // 如果当前打开的详情是刚刚关闭的 RFQ，则刷新详情
        if (rfqToClose && refDetails.current?.currentId === rfqToClose) {
            refDetails.current?.refreshDetails();
        }

        // 刷新列表数据
        fetchData();

        // 重置状态
        setRfqToClose(null);
    };



    return (
        <div className='buyer_content'>
            <Tabs activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

            <div className='content'>


                {list.length > 0 ? <>
                    <div className="rfq_list">
                        {list.map((item, index) => <div className='rfq_item' key={index}>
                            <Flex align='center' justify='space-between' className='rfq_item_header'>
                                <div className='rfq_item_time'>{item.ts}</div>
                                <div className="rfq_item_status">{item.cd ? 'Pending' : 'Completed'}</div>
                            </Flex>
                            <Row className='rfq_item_body' gutter={[8, 8]}>
                                <Col className='rfq_item_prod' span={6}>
                                    <div className='rfq_item_prod_name'>{item.pn}</div>
                                    <div className='rfq_item_prod_desc'>
                                        <Typography.Paragraph ellipsis={{ rows: 4, tooltip: item.ds }} >{item.ds}</Typography.Paragraph>
                                    </div>
                                </Col>
                                <Col className='rfq_item_img' span={14}>
                                    <Image.PreviewGroup>
                                        <Space style={{ flexWrap: 'wrap' }}>
                                            {
                                                item.ps.map((item, key) => (
                                                    <Image src={item.p} width={100} height={100} key={key} />
                                                ))
                                            }
                                        </Space>
                                    </Image.PreviewGroup>
                                </Col>
                                <Col span={4}>
                                    <Flex vertical align='center' justify='center' className='rfq_item_btn_group'>
                                        <div className='btn_details' onClick={() => getDetails(item.id)}>Detail</div>
                                        {
                                            item.cd ?
                                                <div className='btn_close' onClick={() => handleClose(item.id)}>Close</div> :
                                                <div className='btn_republish' onClick={() => handleRepublish(item.id)}>Republish</div>
                                        }
                                    </Flex>
                                </Col>
                            </Row>
                            <div className='detail_pn'><span className='detail_qs'>{item.qs}</span>Quotes Received</div>
                        </div>)}
                    </div>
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
                </> : <Empty description="You haven't posted RFQ" />}

            </div>

            <Details ref={refDetails} handleCloseOpen={openCloseModal}></Details>


            <ModalClose ref={refModalClose} onSuccess={handleCloseSuccess} />

        </div>
    )
}