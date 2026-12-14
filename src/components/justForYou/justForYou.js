// components/justForYou/justForYou.js
'use client';

import { Flex } from 'antd'
import { isNull } from '@/lib/utils';
import ProductItem from '../common/ProductItem/product';
import { useState, useEffect, useCallback, useMemo } from 'react';

const VISIBLE_ITEMS = 8; // 每次渲染的商品数量
const BUFFER_ITEMS = 4;  // 缓冲区商品数量

export default function JustForYou({ recommendList }) {
    if (isNull(recommendList) || recommendList.length <= 0) {
        return null;
    }

    const [visibleStart, setVisibleStart] = useState(0);
    const [containerRef, setContainerRef] = useState(null);

    // 计算可见范围
    const visibleRange = useMemo(() => {
        const start = Math.max(0, visibleStart - BUFFER_ITEMS);
        const end = Math.min(recommendList.length, visibleStart + VISIBLE_ITEMS + BUFFER_ITEMS);
        return { start, end };
    }, [visibleStart, recommendList.length]);

    // 处理滚动事件
    const handleScroll = useCallback(() => {
        if (!containerRef) return;

        const containerRect = containerRef.getBoundingClientRect();
        const itemWidth = 220; // 假设每个商品项的宽度
        const scrollPosition = containerRef.scrollLeft;
        const newVisibleStart = Math.floor(scrollPosition / itemWidth);

        setVisibleStart(newVisibleStart);
    }, [containerRef]);

    // 添加滚动监听
    useEffect(() => {
        if (containerRef) {
            containerRef.addEventListener('scroll', handleScroll);
            return () => containerRef.removeEventListener('scroll', handleScroll);
        }
    }, [containerRef, handleScroll]);

    return (
        <Flex
            className='product_bx'
            ref={setContainerRef}
            onScroll={handleScroll}
        >
            {recommendList.slice(visibleRange.start, visibleRange.end).map((item, index) => (
                <ProductItem
                    key={index + visibleRange.start}
                    item={item}
                />
            ))}
        </Flex>
    );
}