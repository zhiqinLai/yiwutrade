
// src/app/(inquiry)/sendInquiry/send.js

'use client'

import AliUpload from "@/components/AliUpload/upload";
import { Form, Input, Select, Button, Space, message, Spin, Row, Col, Flex } from "antd"

import Image from "next/image"
import _ from 'lodash';
import { useApi } from '@/context/hooks/useApi';
import { useEffect, useState } from "react";
import { useSearchParams } from 'next/navigation';
import { isNull } from "@/lib/utils";
import { useRouter } from 'nextjs-toploader/app';


const chooseQ = [
    "Do you support customization?",
    "Can i get a sample first?",
    "What is the MOQ for this product?",
    "What is the shipping cost?",
]


export default function SendFrom(props) {

    const router = useRouter();

    const api = useApi();


    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);

    const countryRegionOptions = props.countryCodes;

    const searchParams = useSearchParams();

    const [info, setInfo] = useState({});


    useEffect(() => {
        setLoading(true)

        const pid = searchParams.get('pid');

        if (isNull(pid)) {

            message.error('Please select a product');
            setLoading(false)
            return
        }

        // 962001_产品询盘页面初始化
        api.authGet('mtop.order.inquiry.init.info', { data: { pid } }).then(res => {
            const { email, countryCode, mobile, invitationCode } = res
            form.setFieldsValue({ phone: { countryCode: countryCode, mobile }, email, invitationCode })

            if (res.priceList.length > 1) {
                res.price = `${res.priceList[res.priceList.length - 1].u}${res.priceList[res.priceList.length - 1].p
                    } - ${res.priceList[0].u}${res.priceList[0].p}`;
            } else {
                let rP = res.priceList[0].p == "-1" ? 'Negotiable' : res.priceList[0].p;
                res.price = `${res.priceList[0].u}${rP}`;
            }

            setInfo(res)
        }).catch(err => {
        }).finally(() => {
            setLoading(false)
        })

    }, [])


    const normFile = e => {
        if (Array.isArray(e)) {
            return e;
        }
        return e === null || e === void 0 ? void 0 : e.fileList;
    };


    const onFinish = _.debounce((values) => {

        setLoading(true);

        let data = {
            ...values,
            reqPic: values?.reqPic?.length > 0 ? values?.reqPic?.map((item) => item.url.split('?')[0]).join(',') : '',
            countryCode: values.phone.countryCode,
            mobile: values.phone.mobile,
            source: 4,
            sid: info.sid,
            shopName: info.shopName,
            pid: info.prodId,
            phone: ''
        }

        try {
            // 962002_发起产品询盘
            api.authPost('mtop.order.inquiry.save.info', { ...data }).then(res => {
                form.resetFields();
                message.success('Submission successful');
                router.push('/success?type=inquiry');
            }).catch(err => {
                console.error("🚀 ~ onFinish ~ err:", err)
                message.error(err?.msg || 'Submission failed');
            })
        } catch (error) {
            console.log("🚀 ~ onFinish ~ error:", error)
        } finally {
            setLoading(false);
        }



    }, 300);


    return <Spin spinning={loading}>
        <Form
            form={form}
            size="large"
            onFinish={onFinish}
            colon={false}
            labelCol={{ span: 5 }}
            labelAlign="right"
        >

            {info?.prodPic && <div className="info_bx">
                <div className="info_title">To: {info.shopName}</div>
                <Flex align="center" className="info_cont">
                    {info.prodPic && <Image src={info.prodPic + '?x-oss-process=image/resize,w_120'} width={120} height={120} alt="prodPic" className="info_product_img" />}

                    <Flex justify="space-between" className="info_right" vertical>
                        <div className="info_product">{info.prodName}</div>
                        <div className="info_price">{info.price}</div>
                    </Flex>
                </Flex>
            </div>}



            <div className="inp_bx">
                <div className="inp-title">Detailed requiredments</div>
                <Form.Item
                    className="pd-r-20"
                    name="reqContent"
                    noStyle
                >
                    <Input.TextArea showCount maxLength={2000} autoSize={{ minRows: 6 }} styles={{ border: "none" }} placeholder="Hi, i’m interested in this product~" />
                </Form.Item>
                <div className="inp_desc">
                    <p>Or choose from those questions. Click to insert the questions in the box above.</p>
                    <div className="inp_desc_list">
                        {chooseQ.map((item, index) => (
                            <div
                                className="inp_desc_item"
                                key={index}
                                onClick={() => {
                                    const currentValue = form.getFieldValue('reqContent') || '';
                                    form.setFieldsValue({
                                        reqContent: currentValue
                                            ? `${currentValue} ${item}`
                                            : item
                                    });
                                }}
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </div>


            <Form.Item className="pd-r-20" name="reqPic" label="Add photo：" getValueFromEvent={normFile}>
                <AliUpload picDir="2/pro/" max={9} />
            </Form.Item>


            <Form.Item
                className="pd-r-20"
                label="Quantity："
                name="reqNum"
                rules={[
                    { required: true, message: 'Please enter Quantity' },
                ]}
            >
                <Input placeholder="Please enter Quantity" maxLength={7} />
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Email："
                name="email"
                rules={[
                    { required: true, message: 'Please enter Email' },
                    {
                        type: 'email',
                        message: 'Please enter the correct email format',
                    },
                ]}
            >
                <Input placeholder="Please enter Email" maxLength={40} />
            </Form.Item>

            <Form.Item label="Mobile Number：" required className="pd-r-20">
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item
                            name={['phone', 'countryCode']}
                            noStyle
                            rules={[{ required: true, message: 'countryCode is required' }]}
                            width={20}
                        >
                            <Select
                                placeholder="Please select countryCode"
                                showSearch
                                options={countryRegionOptions}
                                fieldNames={{ value: 'code', label: 'code' }}
                                // 关键修改：自定义搜索逻辑
                                filterOption={(input, option) => {
                                    // 同时匹配 name 和 code
                                    const name = String(option?.name || '').toLowerCase();
                                    const code = String(option?.code || '').toLowerCase();
                                    const query = input.toLowerCase();
                                    return name.includes(query) || code.includes(query);
                                }}
                                optionRender={(option) => (
                                    <Space>
                                        <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                                        {option.data.name}
                                        <span>{option.data.code}</span>
                                    </Space>
                                )} />
                        </Form.Item>
                    </Col>
                    <Col span={16}>
                        <Form.Item
                            name={['phone', 'mobile']}
                            noStyle
                            rules={[{ required: true, message: 'mobile is required' }]}
                        >
                            <Input placeholder="Please enter Mobile" />
                        </Form.Item>
                    </Col>
                </Row>
            </Form.Item>


            <Form.Item className="pd-r-20" name="wechat" label="Wechat：">
                <Input placeholder="Please enter your Wechat" maxLength={40} />
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Ship to which country："
                name="country"
                rules={[{ required: true, message: 'Please select Please Ship to which country' }]}
            >
                <Select
                    placeholder="Ship to which country"
                    showSearch
                    options={countryRegionOptions}
                    fieldNames={{ value: 'name', label: 'name' }}
                    filterOption={(input, option) => {
                        // 同时匹配 name 和 code
                        const name = String(option?.name || '').toLowerCase();
                        const code = String(option?.code || '').toLowerCase();
                        const query = input.toLowerCase();
                        return name.includes(query) || code.includes(query);
                    }}
                    optionRender={(option) => (
                        <Space>
                            <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                            {option.data.name}
                            <span>{option.data.code}</span>
                        </Space>
                    )} />
            </Form.Item>

            <Form.Item className="pd-r-20" name="invitationCode" label="Invitation Code：">
                <Input placeholder="Please enter your invitation code (optional)" maxLength={40} />
            </Form.Item>


            <Button htmlType="submit" className="submit-btn" color="danger" variant="solid">
                Send
            </Button>

        </Form>
    </Spin>
}