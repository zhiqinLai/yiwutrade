

'use client'

import { useEffect, useState, useRef } from 'react'
import { useApi } from '@/context/hooks/useApi';
import { maskMobile, maskEmail } from '@/lib/utils'
import './index.scss'
import { message, Spin } from 'antd'

import dynamic from 'next/dynamic';
const AccountModal = dynamic(() => import('@/app/(buyer)/components/modal'), {
    ssr: false // 完全禁用此组件的 SSR
});


export default function Account() {

    const api = useApi();

    const [loading, setLoading] = useState(true);

    const [userInfo, setUserInfo] = useState({});


    const accountModalRef = useRef();

    const getUserInfo = async () => {

        setLoading(true)

        try {
            api.authGet('mtop.user.getUserPersonalData').then(res => {
                setUserInfo(res)
            }).finally(() => {
                setLoading(false)
            })
        } catch (error) {
            message.error(error.msg)
        }


    }

    useEffect(() => {
        getUserInfo()
    }, [])

    const updateInfo = () => {
        getUserInfo()
    }

    const handleChangeUser = (type) => {
        let title = ''

        switch (type) {
            case 'password':
                title = 'Change Password'
                break;
            case 'email':
                title = 'Change Email Address'
                break;
            case 'mobile':
                title = 'Change Mobile Number'
                break;
            default:
                break;
        }

        accountModalRef?.current?.handleOpenModal(title, type)
    }




    return <div className="account_warp buyer_content">
        <div className="title">Account Information</div>

        <Spin spinning={loading}>
            <div className="content">
                <div className="item">
                    <div className="label">Mobile Number：</div>
                    <div className="value">{userInfo?.baseInfo?.countryCode} {maskMobile(userInfo?.baseInfo?.mobile)} <span onClick={() => handleChangeUser('mobile')}>change</span></div>
                </div>
                <div className="item">
                    <div className="label">Email Adress：</div>
                    <div className="value">{maskEmail(userInfo?.baseInfo?.email)} <span onClick={() => handleChangeUser('email')}>change</span></div>
                </div>
                <div className="item">
                    <div className="label">Password：</div>
                    <div className="value"> ********** <span onClick={() => handleChangeUser('password')}>change</span></div>
                </div>
            </div>
        </Spin>

        <AccountModal ref={accountModalRef} userInfo={userInfo?.baseInfo} updateInfo={updateInfo} />
    </div>
}