

import JustForYouWrapper from '@/components/justForYou/index'
import Image from 'next/image'
import { RightOutlined } from '@ant-design/icons'
import './index.scss'
import Link from 'next/link'
export default async function SuccessSubmit({ params, searchParams }) {

    const { type } = await searchParams;

    return <div className="success_submit_warp">

        <div className='box_warp'>

            <div className='success_bx'>
                <Image src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/submit_successfully.png" alt="success" width={160} height={160} />
                <h4>{type == 'inquiry' ? 'Sent successfully' : 'Submit successfully'}</h4>
                <p>{type == 'inquiry' ? 'wait for suppliers reply' : 'The staff will contact you later'}</p>
                <div className='btn_warp'>
                    {
                        type == 'inquiry' ? <>
                            <Link href={'/'} className='btn btn_hollow'>Home <RightOutlined /></Link>
                            <Link href={'/buyer/inquiries'} className='btn btn_solid'>My inquiries <RightOutlined /></Link>
                        </> :
                        type == 'rfq' ? <>
                            <Link href={'/'} className='btn btn_hollow'>Home <RightOutlined /></Link>
                            <Link href={'/buyer/rfq'} className='btn btn_solid'>My RFQs <RightOutlined /></Link>
                        </>:
                            <><Link href={'/'} className='btn btn_solid'>Home <RightOutlined /></Link></>
                    }
                </div>

            </div>

            <JustForYouWrapper />
        </div>


    </div>

}