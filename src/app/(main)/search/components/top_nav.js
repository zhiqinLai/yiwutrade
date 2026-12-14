



// app/search/components/top_nav.js

'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

export default function TopNav({ searchType }) {


    const searchNavItem = [
        { name: 'Product', type: 0, searchTypeName: 'product', },
        { name: 'Suppliers', type: 1, searchTypeName: 'suppliers', },
    ]

    const searchParams = useSearchParams();

    const router = useRouter();

    const type = searchParams.get('type');
    const searchKey = searchParams.get('searchKey');
    const catId = searchParams.get('catId');

    const handleToSearch = (type) => {
        router.push(`/search?type=${type}&searchKey=${searchKey}${catId ? `&catId=${catId}` : ''}`);
    }



    return <Suspense fallback={<div>Loading...</div>}>
        <div className='search_nav box_warp'>
            {
                searchNavItem.map((item, index) => {
                    return (
                        <div key={index} className={`search_nav_item ${item.type == searchType ? 'active' : ''}`} onClick={() => handleToSearch(item.searchTypeName)}>
                            {item.name}
                        </div>
                    )
                })
            }
        </div>
    </Suspense>
}