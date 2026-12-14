'use client'

import { useRef, useState } from 'react'
import { Flex, Carousel, Image } from 'antd'
export default function CarouselWarp({ picArr }) {
    const carouselRef = useRef(null);

    // 默认显示第一个图片
    const [activeIndex, setActiveIndex] = useState(0)
    const afterChange = (action) => {
        if (action == 'next') {
            carouselRef.current.next()
            setActiveIndex((pre) => pre += 1)
        } else {
            carouselRef.current.prev()
            setActiveIndex((pre) => pre -= 1)
        }
    }


    return <div className={`carousel-wrapper ${picArr.length <= 3 ? 'no_padding' : ''}`}>

        {activeIndex != 0 && <img
            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_lf_arrow.png"
            alt="Previous"
            width={53}
            height={53}
            className="navigation-btn prev"
            onClick={() => afterChange('prev')}
            aria-label="Previous slide"
        />}

        <Image.PreviewGroup>
            <Carousel
                ref={carouselRef}
                dots={false}
                infinite={false}
                speed={500}
                slidesToShow={3}    // 每次滑动一组（包含多行多列）
                slidesToScroll={1}  // 每次滑动一组
                className="custom-carousel"
            >
                {picArr.map((item, index) => (
                    <div className={`carousel-item-box`} key={index}>
                        <Flex align='center' justify='center' className='carousel-item'>
                            <Image src={item + '?x-oss-process=image/resize,w_400'} alt='product' />
                        </Flex>
                    </div>
                ))}

            </Carousel>

        </Image.PreviewGroup>

        {activeIndex != (picArr.length - 1) && picArr.length > 3 && <img
            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_rt_arrow.png"
            alt="Next"
            width={53}
            height={53}
            className="navigation-btn next"
            onClick={() => afterChange('next')}
            aria-label="Next slide"
        />}
    </div>

}