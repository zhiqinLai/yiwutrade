// app/(buyer)/buyer/favorites/ClientWrapper.js
'use client'

import { useState } from 'react'
import Tabs from './components/tabs'
import Products from './components/product';
import ShopList from './components/shop';

export default function ClientWrapper({ initialError, prodList, shopList, initialError2, }) {
    const [activeIndex, setActiveIndex] = useState(0);


    return (
        <>
            <Tabs activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

            {
                activeIndex == 0 ?
                    <Products />
                    :
                    <ShopList />
            }


        </>
    )
}