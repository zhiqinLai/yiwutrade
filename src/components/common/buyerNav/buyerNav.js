
// app/components/common/buyerNav/buyerNav.js

"use client"; // 添加客户端指令

import { usePathname } from 'next/navigation';
import Link from "next/link"

export default function BuyerNav() {

    const currentPath = usePathname() || '/'; // 使用客户端hook获取当前路径

    // 路径匹配逻辑
    const isActive = (href) => {
        if (href === '/') return currentPath === href;
        return currentPath.startsWith(href);
    };


    const navList = [
        {
            name: 'Buying Leads',
            children: [
                {
                    name: 'My Inquiries',
                    href: '/buyer/inquiries'
                },
                {
                    name: 'My RFQs',
                    href: '/buyer/rfq'
                }
            ]
        },
        {
            name: 'My Account',
            children: [
                {
                    name: 'Profile',
                    href: '/buyer/profile'
                },
                {
                    name: 'Account Information',
                    href: '/buyer/account'
                },
            ]
        },
        {
            name: 'My Lists',
            children: [
                {
                    name: 'My Favorites',
                    href: '/buyer/favorites'
                },
            ]
        }
    ]

    return <div className="buyer_nav">
        {
            navList.map((item, index) => <div className="nav_item" key={index}>
                <div className="nav_title">{item.name}</div>
                <div className="nav_list">
                    {
                        item.children.map((child, childIndex) => <Link href={child.href} className={`nav_list_item ${isActive(child.href) ? 'active' : ''}`} key={childIndex}>{child.name}</Link>)
                    }
                </div>
            </div>)
        }
    </div>

}