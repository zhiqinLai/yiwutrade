
"use client"

import React, { useEffect, useState, useRef } from 'react';
// import { createClientService } from '@/lib/http/client';
import { useApi } from '@/context/hooks/useApi';
import { Empty, ConfigProvider, Pagination, Flex } from 'antd';
import Image from 'next/image';
import Details from './components/details/details';


export default function InquiryList() {

    const api = useApi();
    const [list, setList] = useState([]);
    const [page, setPage] = useState({ currentPage: 1, totalCount: 0 });
    const [currentPage, setCurrentPage] = useState(1); // 新增分页状态

    const refDetails = useRef(null);


    useEffect(() => {

        const controller = new AbortController();
        const fetchData = async () => {
            try {
                // 962003_获取询盘列表
                const res = await api.authGet('mtop.order.inquiry.list.get', {
                    data: { pageNo: currentPage, pageSize: 10, isBuyer: 1 },
                    signal: controller.signal
                });

                const formattedList = (res?.list || []).map(item => ({
                    ...item,
                    price: item.priceList.length > 1
                        ? `${item.priceList[0].u}${item.priceList[0].p}-${item.priceList[item.priceList.length - 1].u}${item.priceList[item.priceList.length - 1].p}`
                        : `${item.priceList[0].u}${item.priceList[0].p < 0 ? "Negotiable" : item.priceList[0].p }`
                }));

                setList(formattedList);
                setPage(res?.page || { currentPage: 1, totalCount: 0 });
            } catch (error) {
                console.error("🚀 ~ fetchData ~ error:", error)
                if (error?.name !== 'AbortError') {
                    console.error('Fetch inquiries error:', error);
                }
            }
        };

        fetchData();

        return () => controller.abort();
    }, [currentPage]); // 添加 currentPage 作为依赖


    const getDetails = (reqNo) => {
        refDetails.current?.showDrawer(reqNo);
    };

    const handleToShop = (item) => {
        window.open(`/shop/${item.shopIdString}`)
    }

    const handleToProduct = (e, item) => {
        window.open(`/productdetail/${item.prodId}`)
    }

    return (
        <div className="inquiry-list buyer_content">

            {
                list.length > 0 ? (<>
                    <div className='inquiry-list-box'>

                        {
                            list.map((item, index) => (<div className='inquiry-list-item' key={index}>
                                <Flex align="center" justify="space-between" className='inquiry-item-header' onClick={() => handleToShop(item)}>
                                    <div className='inquiry-item-store'>{item.shopName}</div>
                                    <div className='inquiry-item-time'>{item.time}</div>
                                </Flex>
                                <Flex align="center" justify="space-between" className='inquiry-item-body'>
                                    <Flex align="center" justify="space-between" flex={1}>
                                        <Image src={item.prodPic} width={120} height={120} alt={item.prodName} className='inquiry-item-prod-img' />
                                        <Flex vertical flex={1} className='inquiry-item-prod-info' justify='space-between'>
                                            <div className='inquiry-item-prod-name' onClick={(e) => handleToProduct(e, item)}>{item.prodName}</div>
                                            <div className='inquiry-item-prod-price'>{item.price}</div>
                                        </Flex>
                                    </Flex>
                                    <div className='inquiry-item-details'>
                                        <div className='inquiry-item-details-btn' onClick={() => getDetails(item.reqNo)}>Detail</div>
                                        <div className='inquiry-item-details-status'>{item.replyDesc}</div>
                                    </div>
                                </Flex>
                                <div className='inquiry-item-status'>Supplier {item.readDesc}</div>
                            </div>))
                        }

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
                            pageSize={10}
                            current={currentPage}
                            total={page.totalCount}
                            showSizeChanger={false}
                            onChange={(page) => setCurrentPage(page)} />
                    </ConfigProvider>
                </>

                ) : <Empty description="You haven't sent an inquiry" style={{ marginTop: '60px' }} />
            }

            <Details ref={refDetails} ></Details>

        </div>
    );
}