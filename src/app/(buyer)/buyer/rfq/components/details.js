
import { Avatar, Button, Drawer, Flex, Image, Space, Typography, Divider } from 'antd';
import { forwardRef, useImperativeHandle, useState } from 'react';
import './details.scss';
import { useApi } from '@/context/hooks/useApi';

const { Paragraph, Title } = Typography;

const Details = forwardRef((props, ref) => {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const [refDesc, setRefDesc] = useState({});
    const [replyDesc, setReplyDesc] = useState([]);

    const [currentId, setCurrentId] = useState(null);

    useImperativeHandle(ref, () => ({
        showDrawer,
        refreshDetails,
        currentId,
    }));


    const api = useApi();

    const refreshDetails = () => {
        if (currentId) {
            getDesc(currentId);
            getReply(currentId);
        }
    };

    const showDrawer = (id) => {
        setCurrentId(id);
        setOpen(true);
        setLoading(true);
        getDesc(id);
        getReply(id);
    };

    const onClose = () => {
        setOpen(false);
    };

    const getDesc = (id) => {
        // 201006_求购详情(买家)
        api.authGet('mtop.order.business.sdb', {
            data: { id },
        }).then((res) => {
            setLoading(false);
            setRefDesc(res);
        }).catch((err) => {
            console.log("🚀 ~ createClientService ~ err:", err)
        }).finally(() => setLoading(false))
    };

    const getReply = id => {
        // 201006_求购详情(买家)
        api.authGet('mtop.order.business.qsfb', {
            data: { id, pn: 1, ps: 20 },
        }).then((res) => {
            setLoading(false);
            setReplyDesc(res?.list || []);
        }).catch((err) => {
            console.log("🚀 ~ createClientService ~ err:", err)
        }).finally(() => setLoading(false))
    }


    const handleToShop = item => {
        window.open(`/shop/${item.sid}`)
    }

    const handleClose = () => {
        props?.handleCloseOpen?.(currentId)
    }


    return (
        <Drawer
            className="rfq_drawer_warp"
            loading={loading}
            width={480}
            placement="right"
            // closable={false}
            onClose={onClose}
            open={open}
            title="RFQ Details"
        // extra={refDesc.cd.s==1?'pending':'completed'}
        >
            <div className="details-bx">
                <Flex align='center' justify='space-between'>
                    <div className='desc_status'>{refDesc?.cd?.s == 1 ? 'pending' : 'completed'}</div>
                    <div className='desc_btn'>
                        {refDesc?.cd?.s == 1 ?
                            <Flex align='center' justify='center' className='btn_close' onClick={handleClose}>Close</Flex> :
                            <Flex align='center' justify='center' className='btn_republish' onClick={() => window.open(`/rfq?id=${currentId}`, '_blank')}>Republish</Flex>
                        }
                    </div>
                </Flex>
                <div className="detail_pn">{refDesc?.pn}</div>
                <div className="detail_ed">Delivery Date:{refDesc?.ed}</div>
                <div className="detail_ed">Quantity:{refDesc?.no} {refDesc?.unitName}</div>
                <div className="detail_ds">{refDesc?.ds}</div>
                <Flex align='center' wrap>
                    <Image.PreviewGroup>
                        <Space style={{ flexWrap: 'wrap' }}>
                            {
                                refDesc?.ps?.map((item, key) => (
                                    <Image src={item.p} width={100} height={100} key={key} />
                                ))
                            }
                        </Space>
                    </Image.PreviewGroup>
                </Flex>
                <div className="detail_ts">{refDesc?.ts}</div>

                <Divider><span className='detail_qs'>{refDesc?.qs}</span>Quotes Received</Divider>

                {
                    replyDesc.length > 0 && replyDesc?.map((item, key) => <div className='detail_reply'>

                        <div className="detail_reply_sn" onClick={() => handleToShop(item)}>From: {item.sn}</div>
                        <div className="detail_reply_pr">Price: {item.pr}</div>
                        <div className="detail_reply_mq">Min Order Quantity: {item.mq}</div>
                        <div className="detail_ds">{item.originDs}</div>

                        <Flex align='center' wrap>
                            <Image.PreviewGroup>
                                <Space style={{ flexWrap: 'wrap' }}>
                                    {
                                        item.ps?.map((item, key) => (
                                            <Image src={item.p} width={100} height={100} key={key} />
                                        ))
                                    }
                                </Space>
                            </Image.PreviewGroup>
                        </Flex>
                    </div>)
                }

            </div>
        </Drawer>
    );
});

export default Details;
