// app/shop/[id]/ClientWrapper.jsx
'use client'

import { useState } from 'react'
import Shop from './shop'
import TopNav from './components/topNav/topNav'

export default function ClientWrapper({ initialError, factoryInfo, shopId, sellerProducts, productsData, initialError2, cateList, shopInfo, shopInfoDetails }) {
    const [activeIndex, setActiveIndex] = useState(0);

    const [keyword, setKeyword] = useState('');

    const handleSearch = (keyword) => {
        setKeyword(keyword)
    }

    return (
        <>
            <TopNav activeIndex={activeIndex} setActiveIndex={setActiveIndex} keyword={keyword} setKeyword={setKeyword} handleSearch={handleSearch} />
            <Shop
                activeIndex={activeIndex}
                shopId={shopId}
                initialError={initialError}
                factoryInfo={factoryInfo}
                sellerProducts={sellerProducts}
                setActiveIndex={setActiveIndex}

                shopInfo={shopInfo}
                shopInfoDetails={shopInfoDetails}

                productsData={productsData}
                initialError2={initialError2}
                cateList={cateList}
                keyword={keyword}
            />
        </>
    )
}