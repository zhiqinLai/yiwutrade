'use client'

import { Flex, message, Modal } from "antd";

import { useApi } from '@/context/hooks/useApi';


const { confirm } = Modal;

export default function FollowBtn({ isFollow, setIsFollow, shopId }) {

    const api = useApi();


    const handleFollow = () => {

        if (!isFollow) {
            toggleFollow(1);
            return
        }


        confirm({
            title: 'Unfollow this shop?',
            content: 'You will no longer receive updates from this shop.',
            onOk() {
                toggleFollow(0);
            },
            onCancel() {
                console.log('Cancel');
            },
        });


    }

    const toggleFollow = (status) => {
        // 301051_关注、取关店铺
        api.authPost('mtop.shop.store.changeFollow', { shopId, status }).then(res => {
            setIsFollow(status == 0 ? false : true);
            message.success(status == 0 ? 'Unfollowed successfully' : 'Followed successfully');
        }).catch(err => {
            console.log("🚀 ~ api.authPost ~ err:", err)
        })
    }


    return <Flex className={`top_info_btn ${isFollow ? '' : 'btn_follow'}`} align='center' justify='center' onClick={handleFollow}>{isFollow ? 'Unfollow' : 'Follow'}</Flex>
}