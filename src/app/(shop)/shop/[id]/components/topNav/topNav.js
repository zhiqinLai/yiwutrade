
// app/shop/[id]/components/topNav/topNav.js

'use client'

import { Flex, Input, message, Modal } from "antd";

import { useEffect, useState } from "react";

import { SearchOutlined } from "@ant-design/icons";

import { createClientService } from '@/lib/http/client';


const { confirm } = Modal;

const { Search } = Input;

export default function TopNav({ activeIndex, keyword, setActiveIndex, setKeyword, handleSearch }) {


    const navList = [
        { name: 'Profile', id: 0 },
        { name: 'Products', id: 1 },
    ]

    const [searchValue, setSearchValue] = useState('');

    useEffect(() => {
        setSearchValue(keyword)
    }, [keyword])



    const handleChangeActive = (id) => {
        setActiveIndex?.(id)
    }

    const handleSearchProduct = () => {
        setActiveIndex?.(1)
        handleSearch?.(searchValue);
    }


    return <div className="shop_top_nav">
        <div className="box_warp">
            <Flex align="center" justify="space-between">
                <Flex className="top_nav" flex={1} align="center">
                    {
                        navList.map((item, index) => <div className={`top_nav_item ${item.id == activeIndex ? 'active' : ''}`} key={index} onClick={() => handleChangeActive(item.id)}>{item.name}</div>)
                    }
                </Flex>
                <div className="shop_search_bx">
                    <Input
                        prefix={<SearchOutlined className="shop_search_icon" />}
                        addonAfter={<div className="search_btn" onClick={handleSearchProduct}>Search</div>}
                        value={searchValue}
                        placeholder="Search in this store"
                        className="shop_search_input"
                        onChange={e => setSearchValue(e.target.value)}
                    />

                    {/* <Search placeholder="input search text" enterButton /> */}
                </div>
            </Flex>
        </div>
    </div>
}