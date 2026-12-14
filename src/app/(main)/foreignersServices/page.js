

// app/(main)/foreignersServices/page.js
import { RightOutlined } from '@ant-design/icons';

import './index.scss'
import Link from 'next/link';

export default async function ForeignersServices() {


    const pageData = {
        title: "Foreigners services",
        content: ['https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/foreigners_services_content.png'],
    }


    return <div className="foreigners_services_bx">
        <div className="foreigners_services_banner"></div>
        <div className="foreigners_services_content box_warp">
            <h1 className="title">{pageData.title}</h1>
            <div className="content">
                {pageData.content.map((item, index) => (<img src={item} alt={`content${index}`} key={index} className="content_img" />))}

            </div>
        </div>
        <div className='fixed_btn'>
            <Link href="/foreignersServicesFill" className='consult_btn'>Consult now <RightOutlined /></Link>
        </div>
    </div>
}