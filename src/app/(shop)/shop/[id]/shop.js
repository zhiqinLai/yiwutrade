// app/shop/[id]/shop.js
'use client'
import useClientFetch from '@/context/hooks/useClientFetch'
import { Row, Col, Image, Typography, Flex } from 'antd'
import { RightOutlined, CheckCircleOutlined } from '@ant-design/icons'
import Link from 'next/link'
import { isNull } from '@/lib/utils'
import { useEffect, useState, useRef } from 'react'
// import Image from 'next/image'
import AsyncSection from '@/components/common/AsyncSection'
import ProductItem from '@/components/common/ProductItem/product'
import Carousel from "./components/Carousel/Carousel"
import Products from './components/products/products'


const { Paragraph, Text } = Typography;

const processingOptions = ['ODM', "OEM", "OBM", "清加工", "来样加工", "来图加工", "包工包料", "其他"];

export default function Shop(props) {
    const { initialError, shopId, factoryInfo, activeIndex, sellerProducts, setActiveIndex,

        shopInfo, shopInfoDetails,

        initialError2, productsData, cateList,

        keyword,

    } = props
    const { data, error } = useClientFetch({
        apiName: 'mtop.shop.industrialBelt.factory.info',
        params: { shopId, lang: 'en' },
        initialData: factoryInfo,
        initialError
    })

    if (error) throw error;

    const contactData = [
        { name: 'Contacts', value: data?.shopContact?.sellerName },
        { name: 'Mobile Number', value: data?.shopContact?.sellerPhone },
        { name: 'QQ', value: data?.shopContact?.qq },
        { name: 'Wechat', value: data?.shopContact?.wechat },
        { name: 'Email', value: data?.shopContact?.email },
    ]


    const _renderContact = <>
        <div className='title'>Contact</div>
        {
            contactData.filter(item => item.value).map((item, index) => <Flex align='center' justify='space-between' key={index} className='contact_item'>
                <div className='name'>{item.name}</div>
                <div className='value'>{item.value}</div>
            </Flex>)
        }
    </>

    const [shopCateId, setShopCateId] = useState(0)

    useEffect(() => {
        setShopCateId(0)
    }, [activeIndex])


    useEffect(() => {
        setShopCateId(0)
    }, [keyword])


    const searchCateProduct = (shopCateId) => {
        setShopCateId(shopCateId)
    }

    const _renderProducts = <>
        <div className='title'>Product categories</div>
        <div className={`cate_item ${shopCateId == 0 ? 'active' : ''}`} onClick={() => searchCateProduct(0)}>All products ({cateList?.allProds})</div>
        {
            cateList?.list?.map((item, index) => <div className={`cate_item ${shopCateId == item.shopCategoryId ? 'active' : ''}`} key={index} onClick={() => searchCateProduct(item.shopCategoryId)}>{item.shopCategoryName} ({item.prods})</div>)
        }

    </>

    const handleToInFactory = () => {
        window.open(`/inFactory?id=${shopId}`, '_blank');
    }

    const filterTradeType = (str) => {
        var res = ''
        switch (str) {
            case 0:
                res = "Domestic trade";
                break;
            case 2:
                res = "Foreign trade";
                break;
            case 3:
                res = "Domestic trade、Foreign trade";
                break;
        }
        return res
    }


    const _renderStoreInfo = () => {


        const shopData = {
            sysCates: data.sysCates,
            name: data.factoryName,
            address: data.factoryAddress,
            picArr: data.promotionalPics
        };

        if (shopInfo?.isBeltShop == 0) {
            shopData.address = shopInfo.shopAddress;

            let picArr = []

            for (const key in shopInfo.shopLAPic) {
                if (Object.hasOwnProperty.call(shopInfo.shopLAPic, key)) {
                    const element = shopInfo.shopLAPic[key];
                    if (key != 'video' && element) picArr.push(element)
                }
            }

            shopData.picArr = picArr

            const { sellChannel, mainSell, mainBrand } = shopInfoDetails?.shopManager;

            shopData.sellChannel = filterTradeType(sellChannel);

            shopData.mainSell = mainSell;

            shopData.mainBrand = mainBrand;

        }

        return <AsyncSection className='list_bx'>

            {shopData?.picArr?.length > 0 && <Carousel picArr={shopData.picArr} />}

            <div className='store_info'>
                <h4>{shopData.name}</h4>
                {shopData?.sysCates && <div className='list_item'>Main: {shopData.sysCates}</div>}
                {shopData?.address && <div className='list_item'>Address: {shopData.address}</div>}
                <div className='factory_service' onClick={handleToInFactory}>
                    <RightOutlined />
                </div>
                {shopData?.sellChannel && <div className='list_item'>Trade type: {shopData.sellChannel}</div>}
                {shopData?.mainBrand && <div className='list_item'>Brand Name: {shopData.mainBrand}</div>}
            </div>
        </AsyncSection>


    }


    const _renderProductsAtlas = sellerProducts?.length > 0 && <AsyncSection title="Products Atlas" className='list_bx'>
        <div className='btn_all_product' onClick={() => setActiveIndex(1)}>All Product <RightOutlined /></div>
        <Flex align='center' className='product_bx'>
            {
                sellerProducts.slice(0, 4).map((item, index) => <ProductItem key={index} item={item} />)
            }
        </Flex>
    </AsyncSection>

    const _renderOverview = () => {
        if (data?.completeOverviewInfo == 0) {
            return
        }

        let arr = [
            { label: 'Registration time', val: data?.establishTime },
            { label: 'Company area', val: data?.companyArea + ' m²' },
            { label: 'Number of employees', val: data?.employeeNum },
            { label: 'Annual turnover', val: data?.tradeAmount },
            { label: 'Support proofing', val: data?.supportClosing == 1 ? 'Yes' : 'No' },
            { label: 'Equipment quantity', val: data?.processingEquipment + ' tower' },
            { label: 'OEM Brand', val: data?.proxyBrand },
            { label: 'Export Country/Region', val: data?.exportArea },
        ]

        return <AsyncSection title="Overview" className='list_bx'>

            <div className='Overview_bx'>
                {data?.factoryIntroduction && <div className='desc'>{data.factoryIntroduction}</div>}
                <Row className='row_item' gutter={[16, 20]}>
                    {
                        arr.filter(item => item.val).map((item, key) => <Col span={12} key={key}>
                            <Row>
                                <Col span={12} className='label'><CheckCircleOutlined /> {item.label}</Col>
                                <Col span={12} className='value'>{item.val}</Col>
                            </Row>
                        </Col>)
                    }

                </Row>
            </div>
        </AsyncSection>
    }

    const _renderCooperation = () => {

        if (data.completeCooperationInfo == 0) {
            return
        }

        let mode = isNull(data?.processingMode) ? 'Others' : data?.processingMode.split(',').map(i => processingOptions[parseInt(i)]).join(',')

        let arr = [
            { label: 'Processing Mode', val: mode, isShow: true },
            { label: 'Processing Customization', val: data.processingCustom == 1 ? 'Yes' : 'No', isShow: true },
            { label: 'Customized MOQ', val: data.processingMinimum, isShow: data.processingCustom == 1 },
            { label: 'OEM production', val: data.oemProduction == 1 ? 'Yes' : 'No', isShow: true },
            { label: 'OEM MOQ', val: data.oemMinimum, isShow: data.oemProduction == 1 },
            { label: 'Foreign trade order', val: data.foreignOrder == 1 ? 'Yes' : 'No', isShow: true },
            { label: 'Cross border e-commerce', val: data.crossCommerce == 1 ? 'Yes' : 'No', isShow: true },
            { label: 'VAT invoice', val: data.vatInvoice == 1 ? 'Yes' : 'No', isShow: true },
            { label: 'Invoice Points', val: data.vatInvoiceRate + '%', isShow: data.vatInvoice == 1 }
        ]


        return <AsyncSection title="Cooperation" className='list_bx'>
            <Row className='row_item' gutter={[16, 20]}>
                {
                    arr.filter(item => item.isShow).map((item, key) => <Col span={12} key={key}>
                        <Row>
                            <Col span={12} className='label'><CheckCircleOutlined /> {item.label}</Col>
                            <Col span={12} className='value'>{item.val}</Col>
                        </Row>
                    </Col>)
                }

            </Row>
        </AsyncSection>
    }

    const _renderQualification = () => {

        if (data?.completeQualificationInfo == 0) {
            return
        }

        if (isNull(data?.qualificationPics) && isNull(data?.businessLicense)) {
            return
        }

        let picArr = []

        if (data?.businessLicense) {
            picArr.push({
                name: "Business License",
                url: data.businessLicense,
            })
        }

        if (data?.qualificationPics) {
            let arr = JSON.parse(data.qualificationPics);
            picArr.push(...arr);
        }

        return picArr.length > 0 && <AsyncSection title="Qualification" className='list_bx'>
            <Flex align='center' className='qua_box'>
                <Image.PreviewGroup>
                    {picArr.map((item, key) => <div className='qua_item' key={key}>
                        <div className='pic_bx'>
                            <Image src={item.url} alt={item.name} className='img' />
                        </div>
                        <p>{item.name}</p>
                    </div>)}
                </Image.PreviewGroup>
            </Flex>
        </AsyncSection>
    }



    return <div className='shop_warp'>
        <div className='box_warp'>

            <Flex>

                <div className='lf_bx'>
                    <div className='content'>
                        {activeIndex == 0 ? _renderContact : _renderProducts}
                    </div>
                </div>
                <div className='rt_bx hidden'>

                    {activeIndex == 0 && <div className='profile_bx'>


                        {_renderStoreInfo()}

                        {_renderProductsAtlas}

                        {_renderOverview()}

                        {_renderCooperation()}

                        {_renderQualification()}

                    </div>}

                    {activeIndex == 1 && <Products cateId={shopCateId} shopId={shopId} initialError={initialError2} productsData={productsData} keyword={keyword} />}

                </div>

            </Flex>
        </div>
    </div>
}
