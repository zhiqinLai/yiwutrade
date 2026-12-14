// app/(home)/recommendShop.js
'use client'
import useClientFetch from '@/context/hooks/useClientFetch'

export default function RecommendShop({ initialData, initialError }) {
    const { data, error } = useClientFetch({
        apiName: 'mtop.cc.adv.list',
        initialData,
        initialError
    })

    if (error) throw error
    return <div>RecommendShop---{JSON.stringify(data)}</div>
}
