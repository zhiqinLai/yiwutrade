
"use client"

import { Flex } from 'antd'
import Image from 'next/image'
import FollowBtn from './followBtn'
import { useEffect, useState } from 'react'
import { createClientService } from '@/lib/http/client'
export default function TopInfo({ shopInfoDetails, shopId }) {

    const [isFollow, setIsFollow] = useState(false)

    useEffect(() => {
        createClientService().get('mtop.shop.prod.favorite', { data: { shopId } }).then(res => {
            setIsFollow(res);
        }).catch(err => {
            console.log("🚀 ~ createClientService ~ err:", err)

        })
    }, [])


    return <div className='shop_top_info'>
        <div className='box_warp'>
            <Flex align='center' justify='space-between'>
                <Flex className='top_info' flex={1}>
                    <div className='top_info_img'>
                        <Image src={shopInfoDetails?.iconUrl || 'https://macdn.microants.cn/app/icon/shop/default_ycb_icon3.png'} alt={shopInfoDetails?.name} width={64} height={64} className='top_shop_icon' />
                    </div>
                    <Flex className='top_info_text' vertical justify='space-around'>
                        <h2>{shopInfoDetails?.name}</h2>
                        <Flex className='top_info_line' align='center'>
                            {
                                shopInfoDetails?.honorIcons?.map((item, index) => <Flex align='center' className='line' key={index}>
                                    <img src={item?.iconUrl} alt={item.name} className='line_icon' />
                                    <span>{item?.name}</span>
                                </Flex>)
                            }

                        </Flex>
                    </Flex>
                </Flex>
                <FollowBtn isFollow={isFollow} setIsFollow={setIsFollow} shopId={shopId} />
            </Flex>
        </div>
    </div>

}