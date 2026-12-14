

// src/app/(main)/foreignersServicesFill/fillInfo.js

'use client'

import AliUpload from "@/components/AliUpload/upload";
import { Form, Input, Select, Button, Space, message, Spin, Row, Col } from "antd"

import Image from "next/image"
import _ from 'lodash';
import { useState } from "react";
import { useApi } from '@/context/hooks/useApi';
import { countryCodes } from '@/lib/countryCodes'
import { useRouter } from 'nextjs-toploader/app';


export default function FillInfo(props) {

    const router = useRouter();

    const api = useApi();


    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);

    const countryRegionOptions = countryCodes;

    const normFile = e => {
        if (Array.isArray(e)) {
            return e;
        }
        return e === null || e === void 0 ? void 0 : e.fileList;
    };


    const onFinish = _.debounce((values) => {

        setLoading(true);

        if (values.productPic && values.productPic.length > 0) {
            values.productPic = values.productPic
                .map((item) => item.url.split('?')[0] || '').filter(Boolean)
                .join(',');
        } else {
            values.productPic = '';
        }

        let data = {
            ...values,
            countryCode: values.phone.countryCode,
            mobile: values.phone.mobile,
            phone: '',
        }


        // 201002_发布求购信息
        api.authPost('mtop.order.yibuy.addForeignService', { ...data }).then(res => {
            message.success('Submission successful');
            form.resetFields();
            router.push('/success');
        }).catch(err => {
            console.error("🚀 ~ onFinish ~ err:", err)
            message.error(err?.msg || 'Submission failed');
        }).finally(() => {
            setLoading(false);
        });

    }, 300);



    return <Spin spinning={loading}>
        <Form
            form={form}
            size="large"
            labelCol={{ span: 5 }}
            wrapperCol={{ span: 12 }}
            onFinish={onFinish}
            colon={false}
        >

            <h5>What service do you need</h5>

            <Form.Item
                className="pd-r-20 "
                name="serviceContent"
                noStyle
                rules={[{ maxLength: 4000 }]}
            >
                <Input.TextArea autoSize={{ minRows: 6 }} styles={{ border: "none" }} placeholder="Please specify your service requirements" className="service_content" />
            </Form.Item>

            <h5>Purchase product information(optional)</h5>

            <Form.Item
                className="pd-r-20"
                label="product："
                name="purchasingProduct"
            >
                <Input placeholder="Please enter the product" maxLength={40} />
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Quantity："
                name="quantity"
            >
                <Input type="number" placeholder="Please enter the Quantity" maxLength={40} />
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Exporter country："
                name="exporterCountry"
            >
                <Input placeholder="Please enter the Exporter country" maxLength={40} />
            </Form.Item>

            <Form.Item className="pd-r-20" name="productPic" label="Product picture：" getValueFromEvent={normFile}>
                <AliUpload picDir="1/buy/" max={9} />
            </Form.Item>

            <h5>Contact information</h5>

            <Form.Item
                className="pd-r-20"
                label="Name："
                name="name"
                rules={[{ required: true, message: 'Please enter the Exporter Name' }]}
            >
                <Input placeholder="Please enter the Exporter Name" maxLength={40} />
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Gender："
                name="gender"
                rules={[{ required: true, message: 'Please select Gender' }]}>
                <Select placeholder="Please select Gender">
                    <Select.Option value="0">Female</Select.Option>
                    <Select.Option value="1">Male</Select.Option>
                </Select>
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Country/Region："
                name="countryRegion"
                rules={[{ required: true, message: 'Please select Country/Region' }]}
            >
                <Select
                    placeholder="Please select Country/Region"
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
                            rules={[{ required: true, message: 'Please enter your mobile number' }]}
                        >
                            <Input placeholder="Please enter your mobile number" />
                        </Form.Item>
                    </Col>
                </Row>
            </Form.Item>

            <Form.Item
                className="pd-r-20"
                label="Email："
                name="email"
                rules={[
                    { required: true, message: 'Please enter your Email' },
                    {
                        type: 'email',
                        message: 'Please enter the correct email format',
                    },
                ]}
            >
                <Input placeholder="Please enter your Email" maxLength={40} />
            </Form.Item>

            <Form.Item className="pd-r-20" name="wechatId" label="Wechat Id：">
                <Input placeholder="Please enter your Wechat Id" maxLength={40} />
            </Form.Item>

            <Form.Item className="pd-r-20" name="whatsapp" label="WhatsApp：">
                <Input placeholder="Please enter your WhatsApp" maxLength={40} />
            </Form.Item>




            <Form.Item label={null}>
                <Button htmlType="submit" className="submit-btn" color="danger" variant="solid">
                    Submit
                </Button>
            </Form.Item>

        </Form>
    </Spin>
}