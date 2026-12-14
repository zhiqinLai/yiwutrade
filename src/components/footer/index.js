
// components/Footer.js

import Image from 'next/image';
import Link from 'next/link';
import { Flex, Popover, Space } from 'antd';
import './footer.scss'
export default function Footer() {
    const content = (
        <Image
            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/admin/WeChat_official_account.png"
            width={200} height={200} alt='WeChat official account'
        />
    );

    return (
        <Flex align="center" justify="space-around" className="footer-box">
            <Flex align="center" justify="center" className='footer-logo'>
                <Image
                    src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/admin/home-footer-logo.png"
                    alt='logo' fill
                />
            </Flex>
            <Flex align="center" justify="center" className="footer-text">
                <Space size={60}>
                    <Link
                        href="https://wykj.microants.cn/wywt/page/protocolUser.html?lang=en"
                        target="_blank"
                    >
                        Terms of Use
                    </Link>
                    <Link
                        href="https://wykj.microants.cn/wywt/page/protocolPrivacy.html?lang=en"
                        target="_blank"
                    >
                        Privacy Policy
                    </Link>
                    <Link href="#">©️2025. Hangzhou MicroAnts Technology Co., Ltd</Link>
                </Space>
            </Flex>
            <Flex align="center" justify="center" className="footer-text">
                <Space size={60}>
                    <Popover content={content} title="">
                        <img
                            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/admin/home-footer-wechat.png"
                            className="icon-footer"
                            alt='WeChat'
                        />
                    </Popover>
                    <Link href="https://www.instagram.com/yiwutradeapp/" target="_blank">
                        <img
                            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/admin/home-footer-camera.png"
                            className="icon-footer"
                            alt='Instagram'
                        />
                    </Link>
                    <Link
                        href="https://www.douyin.com/user/MS4wLjABAAAASW0k54TDIbJla7kKmw3MNHTxn64T9K7urlU-hqWlVYY"
                        target="_blank"
                    >
                        <img
                            src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/admin/home-footer-douyin.png"
                            className="icon-footer"
                             alt='Douyin'
                        />
                    </Link>
                </Space>
            </Flex>
        </Flex>
    );
}
