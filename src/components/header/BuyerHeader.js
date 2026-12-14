// components/Header/index.js

'use client'
import { Flex } from 'antd';
import Logo from './logo';
import HeaderBar from './headerBar';
import './header.scss';

export default function BuyerHeader() {

    return (
        <header className="page_header">
            <div className='page_header_bx'>
                <Flex align='center' justify='space-between'>
                    <Logo />
                    <div className='buyer_title'>Buyer Central</div>
                    <HeaderBar />
                </Flex>
            </div>
        </header>
    );
}