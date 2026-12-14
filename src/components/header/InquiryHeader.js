// components/Header/index.js

'use client'
import { Flex } from 'antd';
import Logo from './logo';
import './header.scss';

export default function InquiryHeader() {

    return (
        <header className="page_header">
            <div className='page_header_bx'>
                <Flex align='center' justify='space-between'>
                    <Logo />
                </Flex>
            </div>
        </header>
    );
}