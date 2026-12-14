// app/(home)/recommendShop.js
'use client'
import useClientFetch from '@/context/hooks/useClientFetch'
import { Row, Col, Space, Typography, Flex, Carousel, message } from 'antd'
import { RightOutlined } from '@ant-design/icons'
import Link from 'next/link'
import { isNull, encryptData } from '@/lib/utils'
import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
// import { useRouter } from 'next/navigation'
import { useRouter } from 'nextjs-toploader/app';
import { useApi } from '@/context/hooks/useApi';
import { createClientService } from '@/lib/http/client'
import { debounce } from 'lodash' // 导入防抖函数


const { Paragraph, Text } = Typography;

export default function Product({ productData, initialError, prodId, prodDesc }) {
    const { data, error } = useClientFetch({
        apiName: 'mtop.deal.common.prodDetailV51',
        params: { prodId, lang: 'en' },
        initialData: productData,
        initialError
    })

    if (error) throw error;

    const router = useRouter();

    const [isCollect, setIsCollect] = useState(false)

    const [isShowBox, setIsShowBox] = useState(true)

    const [isHovered, setIsHovered] = useState(false);

    // 默认显示第一个图片
    const [activeIndex, setActiveIndex] = useState(0)

    const [showBoxProductInfo, setShowBoxProductInfo] = useState(false)

    const productInfoRef = useRef(null);

    const carouselRef = useRef(null);

    const api = useApi();


    useEffect(() => {

        createClientService().get('mtop.shop.prod.favorite', { data: { prodId } }).then(res => {
            setIsCollect(res);
        }).catch(err => {
            console.log("🚀 ~ createClientService ~ err:", err)
        })
    }, [])


    useEffect(() => {

        const handleIntersection = debounce(([entry]) => {
            setShowBoxProductInfo(!entry.isIntersecting);
        }, 150);

        // 创建 Intersection Observer
        const observer = new IntersectionObserver(handleIntersection, {
            root: null, // 使用视口作为观察区域
            threshold: 0.7, // 当10%元素可见时仍视为可见
            rootMargin: '0px' // 无额外边距
        })

        if (productInfoRef.current) {
            observer.observe(productInfoRef.current)
        }

        return () => {
            observer.disconnect();
            handleIntersection.cancel();
        }
    }, [])



    useEffect(() => {

        const { boxVolumn, boxWeight, numberPerBox, model, marketableCountry } = data;

        if (isNull(boxVolumn) && isNull(boxWeight) && isNull(numberPerBox) && isNull(model) && isNull(marketableCountry)) {
            setIsShowBox(false)
        } else {
            setIsShowBox(true)
        }
    }, [data])



    const afterChange = (action) => {
        if (action == 'next') {
            carouselRef.current.next()
            setActiveIndex((pre) => pre += 1)
        } else {
            carouselRef.current.prev()
            setActiveIndex((pre) => pre -= 1)
        }
    }

    const handleChangePic = index => {
        setActiveIndex(index)
        carouselRef.current.goTo(index)
    }

    const handleToShop = () => {
        router.push(`/shop/${data.shopId}`)
    }



    const _renderProductName = <div className='product_info_line'><Paragraph ellipsis={{ rows: 2 }} className='product_name'>{data.name}</Paragraph></div>

    const _renderProductPrice = <Row className='product_price product_info_line' gutter={[16, 16]}>
        {
            data.priceList.map((item, key) => (
                <Col span={8} className='product_price_item' key={key}>
                    <div className='product_price_item_price'>{item.u} {item.p == '-1' ? 'Negotiable' : item.p}</div>
                    <div className='product_price_item_unit'>MIn.order：{item.n} {data.prodUnit}</div>
                </Col>
            ))
        }
    </Row>

    const _renderProductBox = isShowBox && <div className='product_box_desc product_info_line'>
        {(data.boxVolumn || (data.boxWeight) || (data.numberPerBox)) && <Flex className='product_box_line'>
            <div className='label'>Box Gauge</div>
            <div className='value'>
                {data.boxVolumn && <div className='value_line'>Container size：{data.boxVolumn.split('size')[1]}</div>}
                {data.boxWeight && <div className='value_line'>Container weight：{data.boxWeight.split('weight')[1]}</div>}
                {data.numberPerBox && <div className='value_line'>Packing quantity：{data.numberPerBox.split('quantity')[1]}</div>}
            </div>
        </Flex>}
        {data.model && <Flex className='product_box_line' align='center'>
            <div className='label'>Product Attributes</div>
            <div className='value'>Article Number/Model： {data.model}</div>
        </Flex>}
        {data.marketableCountry && <Flex className='product_box_line' align='center'>
            <div className='label'>Marketable country</div>
            <div className='value'>{data.marketableCountry}</div>
        </Flex>}
    </div>

    const _renderSendInquiry = <div className='product_info_line'>
        <Flex align='center' justify='center' className='btn_send_inquiry' onClick={() => btnHandleSendInquiry()}>Send inquiry <RightOutlined /></Flex>
    </div>

    const btnHandleSendInquiry = () => {
        window.open(`/sendInquiry?pid=${prodId}`, '_blank');
    }

    const handleToInFactory = () => {
        if (data.shopId) {
            window.open(`/inFactory?id=${data.shopId}`, '_blank');
        } else {
            window.open(`/inFactory`, '_blank');
        }
    }

    const handleCollect = () => {
        // 302007_关注/取消关注
        api.authPost('mtop.shop.prod.follow', { id: prodId, favor: !isCollect }).then(res => {

            message.success(!isCollect ? 'Followed successfully' : 'Unfollowed successfully')

            setIsCollect(!isCollect)
        }).catch(err => {
            console.log("🚀 ~ api.authPost ~ err:", err)
        })
    }

    const handleToLookFor = (img) => {
        window.open(`/search?type=identifying&searchKey=${encryptData(img)}`, '_blank')
    }

    return <div className='product_warp'>
        <div className='box_warp'>
            <div className='cate_row'>
                <Space split={<RightOutlined />}>
                    {data?.sysCategoryCascadeVO?.cascade?.map((item, index) => <Link href={`/search?catId=${item.id}&searchKey=${item.name}`} key={index} target='_blank'>{item.name}</Link>)}
                </Space>
            </div>
            <Row gutter={20}>
                <Col span={12}>

                    <div className='product_img'>
                        <Image src={data.pics[activeIndex] + '?x-oss-process=image/resize,w_800'} alt={data.name} fill />

                        <Image src={`https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/product_fllower${isCollect ? '_active' : ''}.png`} alt='collect' width={68} height={68} className='product_collect' onClick={handleCollect} />

                        <Image src={`https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_look_for_product.png`} alt='look_for_product' width={68} height={68} className='product_in_look_for' onClick={() => handleToLookFor(data.pics[activeIndex])} />
                    </div>


                    <div className="carousel-wrapper" style={data.pics.length <= 5 ? { padding: '0' } : {}}>

                        {(activeIndex != 0 && (data.pics.length > 5)) && <Image
                            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_lf_arrow.png"
                            alt="Previous"
                            width={53}
                            height={53}
                            className="navigation-btn prev"
                            onClick={() => afterChange('prev')}
                            aria-label="Previous slide"
                        />}

                        <Carousel
                            ref={carouselRef}
                            dots={false}
                            infinite={false}
                            speed={500}
                            slidesToShow={5}    // 每次滑动一组（包含多行多列）
                            slidesToScroll={1}  // 每次滑动一组
                            className="custom-carousel"
                        >
                            {data.pics.map((item, index) => (
                                <div className={`carousel-item-box ${index == activeIndex ? 'active' : ''}`} key={index} onClick={() => handleChangePic(index)}>
                                    <Flex align='center' justify='center' className='carousel-item'>
                                        <Image src={item + '?x-oss-process=image/resize,w_200'} fill alt='product' />
                                    </Flex>
                                </div>
                            ))}
                        </Carousel>


                        {(activeIndex != (data.pics.length - 1) && (data.pics.length > 5)) && <Image
                            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_rt_arrow.png"
                            alt="Next"
                            width={53}
                            height={53}
                            className="navigation-btn next"
                            onClick={() => afterChange('next')}
                            aria-label="Next slide"
                        />}
                    </div>


                    {
                        !isNull(prodDesc?.data?.description) && <div dangerouslySetInnerHTML={{ __html: prodDesc?.data?.description }} className='product_desc' />
                    }


                </Col>



                <Col span={12}>

                    <div className='product_info' ref={productInfoRef}>

                        {_renderProductName}

                        {_renderProductPrice}

                        {_renderProductBox}

                        {_renderSendInquiry}

                        <div className={`shop_info ${isHovered ? 'hover_info' : ''}`} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} onClick={handleToShop}>
                            <Flex align='center' className='shop_info_line'>
                                <div className='shop_info_logo'>
                                    <Image src={data.shopIcon} alt={data.shopName} width={50} height={50} />
                                </div>
                                <div className='shop_info_box'>
                                    <div className='shop_info_p'>
                                        <Paragraph ellipsis={{ rows: 1 }} className='shop_info_name'>
                                            {data.shopName}
                                        </Paragraph>
                                        <RightOutlined className='icon_rt_arrow' />
                                    </div>
                                    <Flex align='center'>
                                        {data.mgrPeriod && <div className='line_desc'>{data.mgrPeriod} yrs</div>}
                                        {data.employeeNum && <div className='line_desc'>{data.employeeNum} staff</div>}
                                        {data.companyArea && <div className='line_desc'>{data.companyArea} m²</div>}
                                    </Flex>
                                </div>
                            </Flex>
                            <div className='shop_info_address'>Address: {data.shopAddress}</div>
                        </div>

                        <div className='factory_service' onClick={handleToInFactory}>
                            <RightOutlined />
                        </div>
                    </div>


                    <div className='box_product_info' style={{ display: showBoxProductInfo ? 'block' : 'none' }}>

                        {_renderProductName}

                        {_renderProductPrice}

                        {_renderProductBox}

                        {_renderSendInquiry}

                    </div>

                </Col>
            </Row>
        </div>
    </div>
}
