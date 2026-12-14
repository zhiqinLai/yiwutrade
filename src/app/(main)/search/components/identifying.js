"use client"

import { isCompleteImageUrl } from "@/lib/utils";
import { Button, Result, Spin, Empty } from "antd";
import Link from "next/link";
import { useEffect, useState, useRef, useCallback } from "react";
import { useApi } from '@/context/hooks/useApi';
import AsyncSection from '@/components/common/AsyncSection';
import ProductItem from '@/components/common/ProductItem/product';
import Image from "next/image";

export default function Identifying(props) {
    const { imageUrl } = props;
    const api = useApi();

    // 状态管理
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [picArr, setPicArr] = useState([]);

    // 使用ref存储当前激活的图片URL（解决闭包问题）
    const activeImgRef = useRef(imageUrl);
    const [activeImg, setActiveImg] = useState(imageUrl);

    // 使用ref存储分页状态
    const pageRef = useRef({
        current: 1,
        size: 20,
        isFinish: false
    });

    // 防抖计时器
    const scrollTimerRef = useRef(null);
    const isMountedRef = useRef(true);

    // 验证图片URL有效性
    if (!isCompleteImageUrl(imageUrl)) {
        return (
            <Result
                status="warning"
                title="Image processing exception, please try again later."
                extra={
                    <Link href="/">
                        <Button type="primary">Back Home</Button>
                    </Link>
                }
            />
        );
    }

    // 使用useCallback确保函数引用稳定
    const fetchProductResults = useCallback(async () => {
        if (!isMountedRef.current || !activeImgRef.current) return;

        setLoading(true);
        try {
            const res = await api.post('mtop.search.app.prod.picDetectionResult', {
                imageUrl: activeImgRef.current,
                pageNo: pageRef.current.current,
                pageSize: pageRef.current.size
            });

            // 如果是第一页，替换数据；否则追加数据
            if (pageRef.current.current === 1) {
                setList(res?.list?.products || []);
            } else {
                setList(prev => [...prev, ...(res?.list?.products || [])]);
            }

            // 检查是否还有更多数据
            pageRef.current.isFinish = (res?.list?.products?.length || 0) < pageRef.current.size;
        } catch (error) {
            console.error("Get product result error:", error);
        } finally {
            setLoading(false);
        }
    }, [api]);

    // 获取图片结果
    const fetchImageResults = useCallback(async () => {
        if (!isMountedRef.current || !imageUrl) return;

        setLoading(true);
        try {
            const res = await api.post('mtop.search.app.prod.picDetectionDiscern', { imageUrl });
            setPicArr(res?.result || []);

            // 使用ref更新激活图片（避免闭包问题）
            activeImgRef.current = imageUrl;
            setActiveImg(imageUrl);

            // 重置分页
            pageRef.current = {
                current: 1,
                size: 20,
                isFinish: false
            };

            // 获取产品结果
            fetchProductResults();
        } catch (error) {
            console.error("Get image result error:", error);
            // 即使出错也尝试获取产品结果
            activeImgRef.current = imageUrl;
            setActiveImg(imageUrl);
            fetchProductResults();
        } finally {
            setLoading(false);
        }
    }, [api, imageUrl, fetchProductResults]);

    useEffect(() => {
        isMountedRef.current = true;

        // 初始化加载
        fetchImageResults();

        // 设置滚动事件监听
        const handleScroll = () => {
            // 清除之前的计时器
            clearTimeout(scrollTimerRef.current);

            // 设置防抖（300ms）
            scrollTimerRef.current = setTimeout(() => {
                // 计算是否滚动到底部
                const isBottom = window.scrollY + window.innerHeight >= document.body.scrollHeight - 100;

                // 检查是否可以加载更多（使用ref获取当前激活图片）
                if (isBottom && !loading && !pageRef.current.isFinish && activeImgRef.current) {
                    // 增加页码
                    pageRef.current.current += 1;
                    fetchProductResults();
                }
            }, 300);
        };

        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearTimeout(scrollTimerRef.current);
            isMountedRef.current = false;
        };
    }, [imageUrl, fetchProductResults, fetchImageResults]);

    const handleSearchPic = (pic) => {
        // 使用ref更新激活图片（避免闭包问题）
        activeImgRef.current = pic;
        setActiveImg(pic);
        setList([]);

        // 重置分页
        pageRef.current = {
            current: 1,
            size: 20,
            isFinish: false
        };

        // 获取新结果
        fetchProductResults();
    };

    return (
        <div className="identifying_warp">
            <div className="box_warp">
                <Spin spinning={loading} fullscreen></Spin>
                {picArr.length > 0 && (
                    <div className="identifying_pic_bx">
                        {picArr.map((item, key) => (
                            <div
                                className={`pic_item ${activeImg === item ? 'active' : ''}`}
                                key={key}
                                onClick={() => handleSearchPic(item)}
                            >
                                <Image
                                    src={item}
                                    alt="pic"
                                    fill
                                    className="pic_img"
                                />
                            </div>
                        ))}
                    </div>
                )}

                <AsyncSection className='identifying_product_list'>
                    {list.map((item, index) => (
                        <ProductItem key={`${item.id}-${index}`} item={item} btnSend={true} isOpen={true}/>
                    ))}
                </AsyncSection>

                {!loading && list.length === 0 && (
                    <Empty description="No products found" />
                )}

            </div>
        </div>
    );
}