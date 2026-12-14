// components/common/SuppliersItem.js
'use client';

import { Col, Flex, Row, Typography } from 'antd'
import { RightOutlined } from '@ant-design/icons';
import Image from 'next/image'
import { isNull } from '@/lib/utils';
import { useRouter } from 'nextjs-toploader/app';
import './suppliersItem.scss'


const { Paragraph } = Typography;

const rowGutter = 24;

function ProductItem({ item, len = 4 }) {
    const router = useRouter();
    return <Col span={rowGutter / len} className='suppliers_product' onClick={() => { router.push(`/productdetail/${item.id}`) }}>
        <div className='suppliers_product_img_item'>
            <Image
                src={item.picUrl + '?x-oss-process=image/resize,w_300'}
                alt={item.name}
                fill
                className='suppliers_product_img'
                loading='lazy'
                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUGFdj+PLly38ACZgD3EOjaxgAAAAASUVORK5CYII=" />
        </div>
        <Paragraph ellipsis={{ rows: 2 }} className='product_name'>{item.name}</Paragraph>
        <div className='product_price'>{item.priceUnit} {item.priceDetail == '-1' ? 'Negotiable' : item.priceDetail}</div>
    </Col>
}


export default function SuppliersItem({ item, len = 4 }) {


    if (isNull(item)) {
        return null;
    }

    const router = useRouter();

    const handleView = () => {
        router.push(`/shop/${item.id}`)
    }


    return (
        <div className='li_suppliers'>
            <div className='suppliers_name'>{item.name}</div>
            <Flex align='center'>
                {
                    item.honorIcons?.map((item, index) => <Flex align='center' className='line' key={index}>
                        <img src={item?.iconUrl} alt={item.name} className='line_icon' />
                        <span>{item?.name}</span>
                    </Flex>)
                }
            </Flex>
            <Flex>
                <Flex justify='space-between' vertical className='rt_bx'>
                    <div>
                        {item.createTime && <Row gutter={16} className='suppliers_des_li'>
                            <Col span={8} className='suppliers_des_li_title'>Registration time：</Col>
                            <Col span={16} className='suppliers_des_li_desc'>{item.createTime}</Col>
                        </Row>}
                        {item.employeeNum && <Row gutter={16} className='suppliers_des_li'>
                            <Col span={8} className='suppliers_des_li_title'>Number of employees：</Col>
                            <Col span={16} className='suppliers_des_li_desc'>{item.employeeNum}</Col>
                        </Row>}
                        {item.companyArea && <Row gutter={16} className='suppliers_des_li'>
                            <Col span={8} className='suppliers_des_li_title'>Company area：</Col>
                            <Col span={16} className='suppliers_des_li_desc'>{item.companyArea}</Col>
                        </Row>}
                        {item.mainSell && <Row gutter={16} className='suppliers_des_li'>
                            <Col span={8} className='suppliers_des_li_title'>Main Products：</Col>
                            <Col span={16} className='suppliers_des_li_desc'>{item.mainSell}</Col>
                        </Row>}
                        {item.address && <Row gutter={16} className='suppliers_des_li'>
                            <Col span={8} className='suppliers_des_li_title'>Address：</Col>
                            <Col span={16} className='suppliers_des_li_desc'>{item.address}</Col>
                        </Row>}
                    </div>

                    <Flex align='center' justify='center' className='btn_view' onClick={handleView}>View store <RightOutlined /></Flex>
                </Flex>
                <Row gutter={16} className='lf_bx'>
                    {
                        item.products?.slice(0, len).map((item, index) => <ProductItem key={index} item={item} len={len} />)
                    }
                </Row>

            </Flex>
        </div>
    );
}